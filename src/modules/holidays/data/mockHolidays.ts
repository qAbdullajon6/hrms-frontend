export type HolidayRow = {
  id: string;
  dateLabel: string; // "January 01, 2023"
  day: string; // "Tuesday"
  name: string; // "New Year"
  bucket: "upcoming" | "past";
};

export const mockHolidays: HolidayRow[] = [
  { id: "h1", dateLabel: "January 01, 2023", day: "Tuesday", name: "New Year", bucket: "past" },
  { id: "h2", dateLabel: "January 07, 2023", day: "Saturday", name: "International Programmers’ Day", bucket: "past" },
  { id: "h3", dateLabel: "February 04, 2023", day: "Saturday", name: "World Cancer Day", bucket: "past" },
  { id: "h4", dateLabel: "April 01, 2023", day: "Saturday", name: "April Fool Day", bucket: "past" },
  { id: "h5", dateLabel: "May 07, 2023", day: "Monday", name: "International Programmers’ Day", bucket: "past" },
  { id: "h6", dateLabel: "May 22, 2023", day: "Tuesday", name: "International Day for Biological Diversity", bucket: "past" },
  { id: "h7", dateLabel: "June 05, 2023", day: "Monday", name: "International Day for Biological Diversity", bucket: "past" },

  // Upcoming (static)
  { id: "h8", dateLabel: "August 07, 2026", day: "Friday", name: "International Friendship Day", bucket: "upcoming" },
  { id: "h9", dateLabel: "September 15, 2026", day: "Tuesday", name: "International Day of Democracy", bucket: "upcoming" },
  { id: "h10", dateLabel: "November 14, 2026", day: "Saturday", name: "World Diabetes Day", bucket: "upcoming" },
  { id: "h11", dateLabel: "December 25, 2026", day: "Friday", name: "Merry Christmas", bucket: "upcoming" },
];

