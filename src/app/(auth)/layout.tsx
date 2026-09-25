// src/app/(auth)/layout.tsx
// Layout untuk halaman auth (login) — tanpa sidebar/header admin
export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return <div className="min-h-screen">{children}</div>
}
