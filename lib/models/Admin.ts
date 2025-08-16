export interface Admin {
  _id?: string
  username: string
  password: string
  role: "admin"
  createdAt: Date
}

// Static admin credentials
export const ADMIN_CREDENTIALS = {
  username: "admin",
  password: "admin123",
  role: "admin" as const,
}
