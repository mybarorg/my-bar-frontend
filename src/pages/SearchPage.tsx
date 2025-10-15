import { useState } from "react"
import { useAuth } from "@/hooks/useAuth"
import { Search } from "@/components/Search"
import { PageHeader } from "@/components/page-header"
import { SearchFilters } from "@/components/SearchFilters"
import { SearchResults } from "@/components/SearchResults"
import { SearchSuggestions } from "@/components/SearchSuggestions"
import bars from "@/mocks/bars_mocks"

export default function SearchPage() {
    const { isLoading } = useAuth()
    const [searchQuery, setSearchQuery] = useState("")
    const [selectedFilter, setSelectedFilter] = useState("all")

    if (isLoading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900">
                <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-gray-900 dark:border-gray-100"></div>
            </div>
        )
    }

    // Filtrage des résultats basé sur la recherche
    const filteredBars = bars.filter(bar =>
        bar.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        bar.address.toLowerCase().includes(searchQuery.toLowerCase())
    )

    return (
        <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800">
            {/* Header avec recherche */}
            <PageHeader className="p-0 pt-4 px-4">
                <div className="flex w-full items-center gap-3">
                    <Search
                        value={searchQuery}
                        onChange={setSearchQuery}
                        placeholder="Rechercher un bar, un événement..."
                    />
                </div>
            </PageHeader>

            {/* Filtres */}
            <SearchFilters
                selectedFilter={selectedFilter}
                onFilterChange={setSelectedFilter}
            />

            {/* Contenu principal */}
            <div className="px-4 pb-20">
                {searchQuery ? (
                    <SearchResults
                        searchQuery={searchQuery}
                        results={filteredBars}
                    />
                ) : (
                    <SearchSuggestions
                        onSuggestionClick={setSearchQuery}
                        recentBars={bars}
                    />
                )}
            </div>
        </div>
    )
}
