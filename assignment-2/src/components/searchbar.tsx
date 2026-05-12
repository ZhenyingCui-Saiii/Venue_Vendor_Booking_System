// Properties for searchbar component
interface SearchBarProps {
  searchText: string;
  onSearch: (searchText: string) => void;
}

// Searchbar component for filtering venues
export default function SearchBar({ searchText, onSearch }: SearchBarProps) {
  return (
    <div className="icon-text searchbar">
      {/** Searchbar icon */}
      <span className="material-icons unclickable-icon">search</span>
      {/** Searchbar input which triggers filtering on change */}
      <input
        type="text"
        value={searchText}
        placeholder="Search by name or description"
        onChange={(e) => {
          onSearch(e.target.value.trim());
        }}
      />
      {/** Icon for clearing the searchbar input */}
      <span
        className="material-icons clickable-icon"
        title="Clear searchbar"
        onClick={() => {
          onSearch("");
        }}
      >
        clear
      </span>
    </div>
  );
}
