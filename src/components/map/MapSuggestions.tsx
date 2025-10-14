import { interpolate, motion, useTransform } from 'motion/react';
import styled from 'styled-components';
import { Bar } from '@/types/bar';
import { SheetRef } from 'react-modal-sheet';
import { Badge } from '@/components/ui/badge';
import { Star, MapPin, Beer } from 'lucide-react';

export default function MapSuggestions({ bars, sheetRef }: { bars: Bar[], sheetRef: SheetRef }) {
    const Results = styled(motion.div)`
        padding: 0px 16px 16px 16px;
        display: flex;
        flex-direction: column;
    `;
    const Suggestions = styled.div`
        display: flex;
        flex-direction: column;
        gap: 12px;
    `;

    const mix = interpolate([100, 150], [0, 1]);

    const contentOpacity = useTransform(() => {
        return mix(sheetRef.yInverted.get());
    });

    return (
        <Results style={{ opacity: contentOpacity }}>
            <Suggestions>
                {bars.map((bar) => (
                    <motion.div
                        key={bar.id}
                        className="bg-white dark:bg-gray-800 rounded-lg p-4 shadow-sm border border-gray-200 dark:border-gray-700"
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        transition={{ duration: 0.2 }}
                    >
                        <div className="flex items-start justify-between mb-2">
                            <h3 className="font-semibold text-lg">{bar.name}</h3>
                            <Badge variant={bar.is_open ? "success" : "destructive"} className="text-xs">
                                {bar.is_open ? "Ouvert" : "Fermé"}
                            </Badge>
                        </div>

                        <div className="flex items-center gap-1 mb-2">
                            <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                            <span className="text-sm font-medium">{bar.rating}</span>
                        </div>

                        <div className="flex items-start gap-1 mb-2">
                            <MapPin className="h-4 w-4 text-muted-foreground mt-0.5 shrink-0" />
                            <span className="text-sm text-muted-foreground">{bar.address}</span>
                        </div>

                        <div className="flex items-start gap-1">
                            <Beer className="h-4 w-4 text-muted-foreground mt-0.5 shrink-0" />
                            <span className="text-sm text-muted-foreground">{bar.specialties.join(", ")}</span>
                        </div>
                    </motion.div>
                ))}
            </Suggestions>
        </Results>
    )
}
