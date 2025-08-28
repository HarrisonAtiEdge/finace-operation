export const generateRequestId = async (): Promise<string> => {
  try {
    // Try to get the next ID from localStorage or Firebase
    const lastId = localStorage.getItem("lastRequestId")
    const nextId = lastId ? Number.parseInt(lastId) + 1 : 1000

    // Format as REQ-XXXX
    const formattedId = `REQ-${nextId.toString().padStart(4, "0")}`

    // Store the new ID
    localStorage.setItem("lastRequestId", nextId.toString())

    return formattedId
  } catch (error) {
    console.error("[v0] Error generating request ID:", error)
    // Fallback to timestamp-based ID
    return `REQ-${Date.now().toString().slice(-4)}`
  }
}

export const generateExpenseId = async (requestId: string): Promise<string> => {
  try {
    // Generate expense ID based on request ID
    const timestamp = Date.now().toString().slice(-3)
    return `${requestId}-EXP-${timestamp}`
  } catch (error) {
    console.error("[v0] Error generating expense ID:", error)
    return `EXP-${Date.now().toString().slice(-4)}`
  }
}
