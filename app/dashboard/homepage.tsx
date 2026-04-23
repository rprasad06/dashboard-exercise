import { useState } from "react";
import { ToggleGroup, ToggleGroupItem } from "~/components/ui/toggle-group";
import { Dashboard } from "./dashboard";
import { DateRangePicker } from "~/components/ui/date-picker"
import { earliestDate, latestDate } from "./useTankData";
import * as d3 from "d3";

const ALL_TANKS = [1, 2, 3, 4];

export function Homepage() {
  const [selectedTanks, setSelectedTanks] = useState<number[]>(ALL_TANKS);

  const [dateRange, setDateRange] = useState<{ from: Date; to?: Date }>({
    from: earliestDate,
    to: latestDate
  });
  
  const colors = d3.schemeTableau10.slice(0, ALL_TANKS.length);
  

  return (
    <main className="min-h-screen flex flex-col items-center justify-center">
      <header className="flex flex-row w-full p-4 shadow-default">
        <p>Company Name Dashboard</p>

      </header>
      <div id="body-content" className="flex flex-1 w-full h-full p-4 gap-4 flex-row">
        <div id="tank-selection" className="w-[20dvw] min-h-full flex flex-col gap-4 p-4 bg-white shadow-default rounded-lg">

          <DateRangePicker
            onUpdate={({ range }) => setDateRange(range)}
            initialDateFrom={dateRange.from}
            initialDateTo={dateRange.to}
          />

          <ToggleGroup className="w-full flex flex-1 *:flex-1"
            multiple={true}
            value={selectedTanks.map(String)}
            onValueChange={(vals) => setSelectedTanks(vals.map(Number))}
            orientation="vertical"
            variant="outline"
          >
            {ALL_TANKS.map((tank) => (
              <ToggleGroupItem key={tank} value={String(tank)}
                style={{ ["--pressed-color" as string]: colors[tank - 1] }}
                className="aria-pressed:bg-[var(--pressed-color)] aria-pressed:text-white"
              >
                Tank {tank}
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
        </div>
        <Dashboard tanks={selectedTanks} startDate={dateRange.from} endDate={dateRange.to} />
      </div>
    </main>
  );
}
