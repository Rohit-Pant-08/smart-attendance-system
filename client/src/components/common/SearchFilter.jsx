import { HiSearch, HiX } from 'react-icons/hi';

const SearchFilter = ({ value, onChange, placeholder = 'Search...' }) => {
  return (
    <div className="relative">
      <HiSearch className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="input-field pl-10 pr-10"
        id="search-filter"
      />
      {value && (
        <button
          onClick={() => onChange('')}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
        >
          <HiX className="w-4 h-4" />
        </button>
      )}
    </div>
  );
};

export default SearchFilter;
