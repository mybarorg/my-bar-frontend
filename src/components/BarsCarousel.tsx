import { Carousel, CarouselContent, CarouselItem } from "@/components/ui/carousel"
import { BarCard } from "@/components/BarCard"
import { Bar } from "@/types/bar"

interface BarsCarouselProps {
    bars: Bar[]
}

export function BarsCarousel({ bars }: BarsCarouselProps) {
    return (
        <div className="w-full h-full max-h-1/10">
            <Carousel
                opts={{
                    align: "start",
                }}
                className="w-full"
            >
                <CarouselContent>
                    {bars.map((bar, index) => (
                        <CarouselItem key={`${bar.id}-${index}`} className="basis-3/5 md:basis-1/3">
                            <BarCard bar={bar} />
                        </CarouselItem>
                    ))}
                </CarouselContent>
            </Carousel>
        </div>
    )
}
