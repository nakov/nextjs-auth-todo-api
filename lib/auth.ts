import jwt from "jsonwebtoken";

const tokenSecret: string =
  process.env.JWT_SECRET ?? (() => { throw new Error("JWT_SECRET is not configured"); })();
const tokenExpiresIn = "1d";

export function createToken(username: string) {
  return jwt.sign({ sub: username }, tokenSecret, { expiresIn: tokenExpiresIn });
}

export function getUsernameFromRequest(request: { headers: Headers }) {
  const authorization = request.headers.get("authorization");

  if (!authorization?.startsWith("Bearer ")) {
    throw new Error("Missing Bearer token");
  }

  const token = authorization.slice(7).trim();
  const payload = jwt.verify(token, tokenSecret) as jwt.JwtPayload;
  const username = payload.sub;

  if (typeof username !== "string" || !username.trim()) {
    throw new Error("Invalid token");
  }

  return username;
}