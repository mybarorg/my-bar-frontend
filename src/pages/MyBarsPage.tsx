import { PageHeader, PageHeaderHeading, PageHeaderDescription } from "@/components/page-header"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { useAuth } from "@/hooks/useAuth"
import { useNavigate } from "react-router-dom"

export default function MyBarsPage() {
    const { user } = useAuth()
    const navigate = useNavigate()
    const bars = user?.barMembers || []

    return (
        <div className="container mx-auto px-4 pb-24">
            <PageHeader>
                <PageHeaderHeading>Mes Bars</PageHeaderHeading>
                <PageHeaderDescription>
                    Accédez à la gestion de vos établissements
                </PageHeaderDescription>
            </PageHeader>

            <div className="space-y-3 mt-6">
                {bars.length > 0 ? (
                    bars.map((member) => (
                        <Card
                            key={member.id}
                            className="cursor-pointer hover:bg-muted/50 transition-colors hover:shadow-md"
                            onClick={() => navigate(`/my-bars/${member.barId}/manage`)}
                        >
                            <CardContent className="flex items-center justify-between p-4">
                                <span className="font-semibold">{member.barName}</span>
                                <Badge variant="secondary">{member.role.name}</Badge>
                            </CardContent>
                        </Card>
                    ))
                ) : (
                    <Card>
                        <CardContent className="pt-6 text-center text-muted-foreground">
                            Aucun bar associé à ce compte.
                        </CardContent>
                    </Card>
                )}
            </div>
        </div>
    )
}
