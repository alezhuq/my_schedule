"use client"

import * as React from "react"
import { format } from "date-fns"
import { Calendar as CalendarIcon } from "lucide-react"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Calendar } from "@/components/ui/calendar"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import { Label } from "./label"
import { Input } from "./input"

type Props = {
    label: string  
    value?: Date
    timevalue?: string
    onChange: (date: Date | undefined) => void
    isTimeAdded?: boolean
}

export function DatePicker(props: Props) {
  const { label, value, timevalue, onChange, isTimeAdded } = props
  function setTimeValue(e: React.ChangeEvent<HTMLInputElement>) {
    const timeString = e.target.value
    if (!value) return
    const [hours, minutes, seconds] = timeString.split(":").map(Number)
    const updatedDate = new Date(value)
    updatedDate.setHours(hours, minutes, seconds || 0)
    onChange(updatedDate)
 }   
  return (<div className="flex justify-center align-center gap-2">
    <Popover>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          data-empty={!value}
          className="data-[empty=true]:text-muted-foreground w-[280px] justify-start text-left font-normal"
        >
          <CalendarIcon />
          {value ? format(value, "PPP") : <span>{label}</span>}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-auto p-0">
        <Calendar mode="single" selected={value} onSelect={onChange} />
      </PopoverContent>
    </Popover>
    {isTimeAdded && (<div className="flex items-center gap-2">
        <Label htmlFor="time-picker" className="px-1">
          Time
        </Label>
        <Input
          type="time"
          id="time-picker"
          step="1"
          defaultValue="10:30:00"
          className="bg-background appearance-none [&::-webkit-calendar-picker-indicator]:hidden [&::-webkit-calendar-picker-indicator]:appearance-none"
          onChange={setTimeValue}
        />
      </div>)}
    </div>
  )
}