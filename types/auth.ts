// export type UserRole = "operation" | "finance" | "admin"

// export interface User {
//   uid: string
//   email: string
//   displayName?: string
//   phoneNumber?: string
//   role: UserRole
//   emailVerified: boolean
// }

// export interface AuthContextType {
//   user: User | null
//   loading: boolean
//   login: (email: string, password: string, role: UserRole) => Promise<void>
//   loginWithGoogle: (role: UserRole) => Promise<void>
//   register: (email: string, password: string, name: string, phone: string, role: UserRole) => Promise<void>
//   logout: () => Promise<void>
//   updatePassword: (newPassword: string) => Promise<void>
// }
export type UserRole = "operation" | "finance" | "admin" | "operational-admin" | "financial-admin"

export interface User {
  uid: string
  email: string
  displayName?: string
  phoneNumber?: string
  role: UserRole
  emailVerified: boolean
}

export interface AuthContextType {
  user: User | null
  loading: boolean
  login: (email: string, password: string, role: UserRole) => Promise<void>
  loginWithGoogle: (role: UserRole) => Promise<void>
  register: (email: string, password: string, name: string, phone: string, role: UserRole) => Promise<void>
  logout: () => Promise<void>
  updatePassword: (newPassword: string) => Promise<void>
}
