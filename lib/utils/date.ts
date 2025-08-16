export function calculateDaysLeft(dueDate: Date): number {
  const today = new Date()
  const due = new Date(dueDate)
  const diffTime = due.getTime() - today.getTime()
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
  return diffDays
}

export function formatDate(date: Date): string {
  return new Date(date).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  })
}

export function getDaysLeftStatus(daysLeft: number): "success" | "warning" | "danger" {
  if (daysLeft > 7) return "success"
  if (daysLeft > 0) return "warning"
  return "danger"
}
