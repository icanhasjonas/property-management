"use client"

import * as React from "react"
import { cn } from "@/lib/utils"

export interface SwitchProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'type'> {
	checked?: boolean
	onCheckedChange?: (checked: boolean) => void
}

const Switch = React.forwardRef<HTMLInputElement, SwitchProps>(
	({ className, checked, onCheckedChange, ...props }, ref) => {
		const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
			onCheckedChange?.(event.target.checked)
		}

		return (
			<label className="inline-flex items-center cursor-pointer">
				<input
					type="checkbox"
					className="sr-only"
					ref={ref}
					checked={checked}
					onChange={handleChange}
					{...props}
				/>
				<div
					className={cn(
						"relative w-11 h-6 bg-gray-200 rounded-full transition-colors duration-200 ease-in-out",
						"focus-within:ring-2 focus-within:ring-offset-2 focus-within:ring-blue-500",
						checked ? "bg-blue-600" : "bg-gray-200",
						className
					)}
				>
					<div
						className={cn(
							"absolute top-0.5 left-0.5 bg-white w-5 h-5 rounded-full transition-transform duration-200 ease-in-out",
							checked ? "translate-x-5" : "translate-x-0"
						)}
					/>
				</div>
			</label>
		)
	}
)

Switch.displayName = "Switch"

export { Switch }