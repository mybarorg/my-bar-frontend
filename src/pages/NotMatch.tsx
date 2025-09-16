import { Link } from "react-router-dom"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

export default function NotMatch() {
    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900 py-12 px-4">
            <Card className="w-full max-w-md text-center">
                <CardHeader>
                    <CardTitle className="text-2xl font-bold text-gray-900 dark:text-gray-100">
                        404 - Page non trouvée
                    </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                    <p className="text-gray-600 dark:text-gray-400">
                        Désolé, la page que vous recherchez n'existe pas.
                    </p>
                    <Button asChild>
                        <Link to="/">
                            Retour au dashboard
                        </Link>
                    </Button>
                </CardContent>
            </Card>
        </div>
    )
}