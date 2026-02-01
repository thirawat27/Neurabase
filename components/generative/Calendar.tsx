import { memo, useState } from 'react';
import type { CalendarData } from '@/lib/toolCalling';
import { CalendarDays, ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface CalendarProps {
    data: CalendarData;
}

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

const colorMap: Record<string, string> = {
    blue: 'bg-blue-500',
    green: 'bg-green-500',
    red: 'bg-red-500',
    yellow: 'bg-yellow-500',
    purple: 'bg-purple-500',
    pink: 'bg-pink-500',
    orange: 'bg-orange-500',
};

export const Calendar = memo(function Calendar({ data }: CalendarProps) {
    const [currentDate, setCurrentDate] = useState(() => {
        // Start from the first event's date or today
        if (data.events.length > 0) {
            return new Date(data.events[0].date);
        }
        return new Date();
    });

    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();

    const firstDayOfMonth = new Date(year, month, 1);
    const lastDayOfMonth = new Date(year, month + 1, 0);
    const startingDay = firstDayOfMonth.getDay();
    const totalDays = lastDayOfMonth.getDate();

    const prevMonth = () => setCurrentDate(new Date(year, month - 1, 1));
    const nextMonth = () => setCurrentDate(new Date(year, month + 1, 1));

    const getEventsForDate = (day: number) => {
        const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
        return data.events.filter(e => e.date === dateStr);
    };

    const days = [];
    for (let i = 0; i < startingDay; i++) {
        days.push(<div key={`empty-${i}`} className="h-12" />);
    }
    for (let day = 1; day <= totalDays; day++) {
        const events = getEventsForDate(day);
        const isToday = new Date().toDateString() === new Date(year, month, day).toDateString();

        days.push(
            <div
                key={day}
                className={cn(
                    "h-12 p-1 border border-border rounded-lg relative",
                    isToday && "bg-primary/10 border-primary"
                )}
            >
                <span className={cn(
                    "text-xs font-medium",
                    isToday ? "text-primary" : "text-foreground"
                )}>
                    {day}
                </span>
                {events.length > 0 && (
                    <div className="absolute bottom-1 left-1 right-1 flex flex-col gap-0.5">
                        {events.slice(0, 2).map((event, i) => (
                            <div
                                key={i}
                                className={cn(
                                    "text-[10px] text-white px-1 rounded truncate",
                                    colorMap[event.color || 'blue'] || 'bg-primary'
                                )}
                                title={event.title}
                            >
                                {event.title}
                            </div>
                        ))}
                        {events.length > 2 && (
                            <div className="text-[10px] text-muted-foreground">
                                +{events.length - 2} more
                            </div>
                        )}
                    </div>
                )}
            </div>
        );
    }

    return (
        <div className="my-4 rounded-xl border border-border bg-card shadow-sm overflow-hidden">
            <div className="flex items-center justify-between border-b border-border px-4 py-3">
                <h3 className="flex items-center gap-2 text-lg font-semibold text-foreground">
                    <CalendarDays className="h-5 w-5 text-primary" />
                    {data.title}
                </h3>
            </div>

            <div className="p-4">
                <div className="flex items-center justify-between mb-4">
                    <Button variant="ghost" size="sm" onClick={prevMonth}>
                        <ChevronLeft className="h-4 w-4" />
                    </Button>
                    <span className="font-semibold text-foreground">
                        {MONTHS[month]} {year}
                    </span>
                    <Button variant="ghost" size="sm" onClick={nextMonth}>
                        <ChevronRight className="h-4 w-4" />
                    </Button>
                </div>

                <div className="grid grid-cols-7 gap-1 mb-2">
                    {DAYS.map(day => (
                        <div key={day} className="text-center text-xs font-medium text-muted-foreground py-1">
                            {day}
                        </div>
                    ))}
                </div>

                <div className="grid grid-cols-7 gap-1">
                    {days}
                </div>
            </div>
        </div>
    );
});
