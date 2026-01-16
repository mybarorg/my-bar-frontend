import { Clipboard } from "@capacitor/clipboard"
import { toast } from "sonner"

export const writeToClipboard = async (text: string) => {
  try {
    await Clipboard.write({
      string: text,
    })

    toast.success("Copied to clipboard")
  } catch (error) {
    console.error(error)
  }
}

export const checkClipboard = async () => {
  const { type, value } = await Clipboard.read()

  return { type, value }
}
