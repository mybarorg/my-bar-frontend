import { Button } from "@/components/ui/button"

interface GoogleNativeButtonProps {
    onClick: () => void
    label?: string
}

export function GoogleNativeButton({
    onClick,
    label = "Se connecter avec Google"
}: GoogleNativeButtonProps) {
    return (
        <Button
            onClick={onClick}
            variant="outline"
            className="flex items-center gap-2 h-12 px-6 w-full"
        >
            <img src="/icons/google.png" alt="Google" className="w-5 h-5" />
            <span>{label}</span>
        </Button>
    )
}

