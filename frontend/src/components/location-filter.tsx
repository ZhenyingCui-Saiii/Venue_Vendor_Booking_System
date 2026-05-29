// Properties of location filter component
interface LocationFilterProps {
  street: string;
  suburb: string;
  postalCode: string;
  state: string;
  rangeKm: number;
  onStreetChange: (value: string) => void;
  onSuburbChange: (value: string) => void;
  onPostalCodeChange: (value: string) => void;
  onStateChange: (value: string) => void;
  onRangeChange: (value: number) => void;
  onApplyLocationFilter: (address: string, range: number) => void;
}

// Location filter component
export default function LocationFilter({
  street,
  suburb,
  postalCode,
  state,
  rangeKm,
  onStreetChange,
  onSuburbChange,
  onPostalCodeChange,
  onStateChange,
  onRangeChange,
  onApplyLocationFilter,
}: LocationFilterProps) {
  // State for storing full address as well-formed address string for geocoding api
  const fullAddress = [
    street,
    suburb,
    [state, postalCode].filter((part) => part.trim() !== "").join(" "),
  ]
    .filter((part) => part.trim() !== "")
    .join(", ");

  // Display of location filter
  return (
    <div className="w-full max-w-[32rem]">
      {/** Location fitler form */}
      <form className="location-filter-form w-full box-border">
        {/** Range for filter in kilometres */}
        <div className="location-filter-input">
          <label>Range in km</label>
          <input
            className="searchbar w-[18rem] max-w-full box-border"
            type="number"
            value={rangeKm}
            onChange={(e) => onRangeChange(Number(e.target.value))}
            placeholder="Range in kilometres"
          />
        </div>

        {/** Address used in filter: street */}
        <div className="location-filter-input">
          <label>Street</label>
          <input
            className="searchbar box-border"
            type="text"
            value={street}
            onChange={(e) => onStreetChange(e.target.value)}
            placeholder="5-17 Flemington Rd"
          />
        </div>

        {/** Address used in filter: suburb*/}
        <div className="location-filter-input">
          <label>Suburb</label>
          <input
            className="searchbar box-border"
            type="text"
            value={suburb}
            onChange={(e) => onSuburbChange(e.target.value)}
            placeholder="NORTH MELBOURNE"
          />
        </div>

        {/** Address used in fitler: postal code */}
        <div className="location-filter-input">
          <label>Postal code</label>
          <input
            className="searchbar box-border"
            type="text"
            value={postalCode}
            onChange={(e) => onPostalCodeChange(e.target.value)}
            placeholder="3051"
          />
        </div>

        {/** Address used in filter: state */}
        <div className="location-filter-input">
          <label>State</label>
          <select
            className="searchbar box-border"
            value={state}
            onChange={(e) => onStateChange(e.target.value)}
          >
            <option value="">--Please select a state--</option>
            <option value="ACT">Australian Capital Territory</option>
            <option value="VIC">Victoria</option>
            <option value="NSW">New South Wales</option>
            <option value="QLD">Queensland</option>
            <option value="WA">Western Australia</option>
            <option value="SA">South Australia</option>
            <option value="NT">Northern Territory</option>
            <option value="TAS">Tasmania</option>
          </select>
        </div>
      </form>
      {/** Apply filter button */}
      <button
        className="big-btn-reverse w-full box-border"
        onClick={() => onApplyLocationFilter(fullAddress, rangeKm)}
      >
        Apply filter
      </button>
    </div>
  );
}
