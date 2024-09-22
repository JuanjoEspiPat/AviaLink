import React, { useEffect, useState } from 'react';

export default function SelectorCiudades() {
    const [inputValue, setInputValue] = useState('');
    const [cities, setCities] = useState([]);
    const [filteredCities, setFilteredCities] = useState([]);

    fetch('https://api-places-colombia.herokuapp.com/')
        .then(response => response.json())
        .then(data => console.log(data));

    return (
        <div>
            <input
                type="text"
                value={inputValue}
                onChange={(e) => {
                    setInputValue(e.target.value);
                    setFilteredCities(
                        cities.filter((city) =>
                            city.toLowerCase().includes(e.target.value.toLowerCase())
                        )
                    );
                }}
            />
            <ul>
                {filteredCities.map((city) => (
                    <li key={city}>{city}</li>
                ))}
            </ul>
        </div>
    );
}