import { appConfig } from "@/config/app"

type AppLogoProps = Readonly<{
  withName?: boolean
}>

export function AppLogo({ withName = true }: AppLogoProps) {
  return (
    <div className="flex items-center gap-2">
      <div className="size-6 fill-gray-900 dark:fill-gray-50">
        <img src="/beer.png" alt="Logo" className="h-8 w-8" />
      </div>
      {withName && (
        <span className="font-semibold text-nowrap">{appConfig.name}</span>
      )}
    </div>
  )
}
