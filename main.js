// declare the map variable here to give it a global scope
let myMap;

// we might as well declare our baselayer(s) here too
const CartoDB_Positron = L.tileLayer(
	'https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png', 
	{
		attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
	}
);


const Stamen_Toner = L.tileLayer(
    'https://stamen-tiles.a.ssl.fastly.net/toner/{z}/{x}/{y}.png',
    {
        attribution: '&copy; <a href="http://stamen.com">Stamen Design</a>, ' +
                     '&copy; <a href="http://openstreetmap.org">OpenStreetMap</a> contributors'
    }
);

// add the basemap style(s) to a JS object
let baseLayers = {
	"CartoDB": CartoDB_Positron,
	"Stamen Toner": Stamen_Toner
};

function fetchData(url){
    fetch(url)
        .then(function(response){
            return response.json();
        })
        .then(function(json){
            // create a Leaflet GeoJSON layer using the fetched json and add it to the map
            L.geoJson(json, {
                style: styleAll,
                pointToLayer: generateCircles,
                onEachFeature: addPopups
            }).addTo(myMap);
        });
}

function generateCircles(feature, latlng) {
	return L.circleMarker(latlng);
}

function styleAll(feature, latlng) {
	console.log(feature.properties.STATION || feature.properties.City);

	var styles = {
		dashArray: null,
		dashOffset: null,
		lineJoin: null,
		lineCap: null,
		stroke: false,
		color: '#000',
		opacity: 1,
		weight: 1,
		fillColor: null,
		fillOpacity: 0
	};

	// styles only point geometries
	if (feature.geometry.type === "Point") {
		styles.fillColor = feature.properties.POSTALCODE ? 'cyan' : '#fff';
		styles.fillOpacity = 0.5;
		styles.stroke = true;
		styles.radius = 9;
	}

	return styles;
}

function addPopups(feature, layer) {
	let popupContent = feature.properties.STATION || feature.properties.City || "No Name";
	layer.bindPopup(`<b>${popupContent}</b>`);
}

function loadMap(mapid){
	console.log("Selected map:", mapid);

	try {
		myMap.remove(); // removes existing map when switching
	} catch(e) {
		console.log("No map to delete.");
	} finally {
		if (mapid === 'mapa') {
			myMap = L.map('mapdiv', {
				center: [46.58, -78.19],
				zoom: 5,
				maxZoom: 18,
				minZoom: 3,
				layers: [CartoDB_Positron]
			});

			let lcontrol = L.control.layers(baseLayers);
			lcontrol.addTo(myMap);

			fetchData("https://raw.githubusercontent.com/brubcam/GEOG-464_Lab-7/main/DATA/train-stations.geojson");

		} else if (mapid === 'mapb') {
			myMap = L.map('mapdiv', {
				center: [20, 0],
				zoom: 2,
				maxZoom: 10,
				minZoom: 2,
				layers: [CartoDB_Positron]
			});

			let lcontrol = L.control.layers(baseLayers);
			lcontrol.addTo(myMap);

			fetchData("https://raw.githubusercontent.com/brubcam/GEOG-464_Lab-7/main/DATA/megacities.geojson");
		}
	}
}

document.addEventListener("DOMContentLoaded", function() {
	const selectMenu = document.getElementById("mapdropdown");
	selectMenu.addEventListener("change", function() {
		loadMap(this.value);
	});
});
