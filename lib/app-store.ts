import bcrypt from "bcryptjs";
import { promises as fs } from "fs";
import path from "path";
import { randomUUID } from "crypto";

export type TodoItem = {
  id: string;
  title: string;
  isCompleted: boolean;
  createdDate: string;
};

export type UserRecord = {
  username: string;
  passwordHash: string;
  todos: TodoItem[];
};

type AppData = {
  users: UserRecord[];
};

const dataFilePath = path.join(process.cwd(), "data", "app-data.json");
const defaultData: AppData = { users: [] };

let queue = Promise.resolve();

function normalizeUsername(username: string) {
  return username.trim().toLowerCase();
}

async function ensureDataFile() {
  await fs.mkdir(path.dirname(dataFilePath), { recursive: true });

  try {
    await fs.access(dataFilePath);
  } catch {
    await fs.writeFile(dataFilePath, JSON.stringify(defaultData, null, 2), "utf8");
  }
}

async function readData(): Promise<AppData> {
  await ensureDataFile();
  const raw = await fs.readFile(dataFilePath, "utf8");

  if (!raw.trim()) {
    return { ...defaultData };
  }

  try {
    const parsed = JSON.parse(raw) as Partial<AppData>;
    return {
      users: Array.isArray(parsed.users) ? parsed.users : []
    };
  } catch {
    throw new Error("Data file is corrupted");
  }
}

async function writeData(data: AppData) {
  await ensureDataFile();
  await fs.writeFile(dataFilePath, JSON.stringify(data, null, 2), "utf8");
}

async function withDataLock<T>(fn: () => Promise<T>) {
  const next = queue.then(fn, fn);
  queue = next.then(
    () => undefined,
    () => undefined
  );
  return next;
}

function findUser(data: AppData, username: string) {
  const normalized = normalizeUsername(username);
  return data.users.find((user) => normalizeUsername(user.username) === normalized);
}

export async function registerUser(username: string, password: string) {
  return withDataLock(async () => {
    const cleanUsername = username.trim();
    if (!cleanUsername) {
      throw new Error("Username is required");
    }

    if (password.length < 6) {
      throw new Error("Password must be at least 6 characters");
    }

    const data = await readData();
    const existingUser = findUser(data, cleanUsername);

    if (existingUser) {
      throw new Error("Username already exists");
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const user: UserRecord = {
      username: cleanUsername,
      passwordHash,
      todos: []
    };

    data.users.push(user);
    await writeData(data);

    return { username: user.username };
  });
}

export async function authenticateUser(username: string, password: string) {
  const data = await readData();
  const user = findUser(data, username);

  if (!user) {
    throw new Error("Invalid username or password");
  }

  const isValid = await bcrypt.compare(password, user.passwordHash);
  if (!isValid) {
    throw new Error("Invalid username or password");
  }

  return { username: user.username };
}

export async function listTodos(username: string) {
  const data = await readData();
  const user = findUser(data, username);

  if (!user) {
    throw new Error("User not found");
  }

  return [...user.todos].sort((left, right) => right.createdDate.localeCompare(left.createdDate));
}

export async function getTodo(username: string, todoId: string) {
  const data = await readData();
  const user = findUser(data, username);

  if (!user) {
    throw new Error("User not found");
  }

  return user.todos.find((todo) => todo.id === todoId) ?? null;
}

export async function createTodo(username: string, title: string, isCompleted = false) {
  return withDataLock(async () => {
    const cleanTitle = title.trim();

    if (!cleanTitle) {
      throw new Error("Title is required");
    }

    const data = await readData();
    const user = findUser(data, username);

    if (!user) {
      throw new Error("User not found");
    }

    const todo: TodoItem = {
      id: randomUUID(),
      title: cleanTitle,
      isCompleted,
      createdDate: new Date().toISOString()
    };

    user.todos.push(todo);
    await writeData(data);

    return todo;
  });
}

export async function updateTodo(
  username: string,
  todoId: string,
  updates: { title?: string; isCompleted?: boolean }
) {
  return withDataLock(async () => {
    const data = await readData();
    const user = findUser(data, username);

    if (!user) {
      throw new Error("User not found");
    }

    const todo = user.todos.find((item) => item.id === todoId);
    if (!todo) {
      return null;
    }

    if (updates.title !== undefined) {
      const cleanTitle = updates.title.trim();
      if (!cleanTitle) {
        throw new Error("Title cannot be empty");
      }

      todo.title = cleanTitle;
    }

    if (updates.isCompleted !== undefined) {
      todo.isCompleted = updates.isCompleted;
    }

    await writeData(data);
    return todo;
  });
}

export async function deleteTodo(username: string, todoId: string) {
  return withDataLock(async () => {
    const data = await readData();
    const user = findUser(data, username);

    if (!user) {
      throw new Error("User not found");
    }

    const index = user.todos.findIndex((todo) => todo.id === todoId);
    if (index === -1) {
      return false;
    }

    user.todos.splice(index, 1);
    await writeData(data);
    return true;
  });
}