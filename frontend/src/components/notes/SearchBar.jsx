import React from "react";
import { Search } from "lucide-react";

const SearchBar = ({ value, onChange }) => (
  <div className="relative w-full max-w-xs">
    <input
      type="text"
      className="border rounded pl-9 pr-3 py-2 w-full"
      placeholder="Search notes..."
      value={value}
      onChange={(e) => onChange(e.target.value)}
    />
    <Search className="absolute left-2 top-2.5 text-gray-400" size={18} />
  </div>
);

export default SearchBar;
