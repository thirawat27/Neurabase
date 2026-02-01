"use client";

import * as React from "react"
import { Moon, Sun, Monitor } from "lucide-react"
import { useTheme } from "next-themes"
import { Button } from "@/components/ui/button"

export function ThemeToggle() {
    const { setTheme, theme } = useTheme()
    const [mounted, setMounted] = React.useState(false)

    React.useEffect(() => {
        setMounted(true)
    }, [])

    if (!mounted) {
        return (
            <div className="flex bg-muted/50 rounded-full p-1 border">
                <Button variant="ghost" size="icon" className="h-7 w-7 rounded-full">
                    <Sun className="h-3.5 w-3.5" />
                </Button>
                <Button variant="ghost" size="icon" className="h-7 w-7 rounded-full">
                    <Monitor className="h-3.5 w-3.5" />
                </Button>
                <Button variant="ghost" size="icon" className="h-7 w-7 rounded-full">
                    <Moon className="h-3.5 w-3.5" />
                </Button>
            </div>
        )
    }

    return (
        <div className="flex bg-muted/50 rounded-full p-1 border">
            <Button
                variant={theme === 'light' ? 'secondary' : 'ghost'}
                size="icon"
                className="h-7 w-7 rounded-full"
                onClick={() => setTheme("light")}
                title="Light Mode"
            >
                <Sun className="h-3.5 w-3.5" />
                <span className="sr-only">Light</span>
            </Button>
            <Button
                variant={theme === 'system' ? 'secondary' : 'ghost'}
                size="icon"
                className="h-7 w-7 rounded-full"
                onClick={() => setTheme("system")}
                title="System Preference"
            >
                <Monitor className="h-3.5 w-3.5" />
                <span className="sr-only">System</span>
            </Button>
            <Button
                variant={theme === 'dark' ? 'secondary' : 'ghost'}
                size="icon"
                className="h-7 w-7 rounded-full"
                onClick={() => setTheme("dark")}
                title="Dark Mode"
            >
                <Moon className="h-3.5 w-3.5" />
                <span className="sr-only">Dark</span>
            </Button>
        </div>
    )
}
