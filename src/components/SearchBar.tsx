import { useState } from 'react';
import type { EventFilters } from '../types';
import '../styles/SearchBar.css';

interface SearchBarProps {
  onSearch: (filters: EventFilters) => void;
}

const SearchBar = ({ onSearch }: SearchBarProps) => {
  const [search, setSearch] = useState('');
  const [location, setLocation] = useState('');

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    onSearch({
      search: search.trim() || undefined,
      location: location.trim() || undefined,
    });
  };

  const handleClear = () => {
    setSearch('');
    setLocation('');
    onSearch({});
  };

  return (
    <form onSubmit={handleSearch} className="search-bar">
      <div className="search-inputs">
        <input
          type="text"
          placeholder="Search events..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="search-input"
        />
        <input
          type="text"
          placeholder="Filter by location..."
          value={location}
          onChange={(e) => setLocation(e.target.value)}
          className="search-input"
        />
      </div>
      <div className="search-actions">
        <button type="submit" className="btn-search">
          Search
        </button>
        <button type="button" onClick={handleClear} className="btn-clear">
          Clear
        </button>
      </div>
    </form>
  );
};

export default SearchBar;
