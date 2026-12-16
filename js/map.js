// map.js – the map on the home page and on the "Visit info" tabs.
// Uses the Leaflet library (loaded in the HTML before this file).

// the three places: position, colour icon and travel times from Aarhus H
const places = {
    ukh: {
        name: "UKH",
        what: "Make",
        address: "Grethe Scheuers Allé 5B",
        lat: 56.15914,
        lng: 10.18650,
        icon: "amphora",
        routes: { walk: "25 min · 1.9 km", bike: "12 min · 2.0 km", bus: "15 min · 2.0 km", car: "8 min · 2.0 km" }
    },
    cs: {
        name: "Creative Space",
        what: "Paint",
        address: "Studsgade 7",
        lat: 56.15935,
        lng: 10.20980,
        icon: "paintbrush",
        routes: { walk: "16 min · 1.2 km", bike: "8 min · 1.4 km", bus: "10 min · 1.6 km", car: "7 min · 1.6 km" }
    },
    lertoj: {
        name: "Lertøj",
        what: "Buy",
        address: "Badstuegade 4",
        lat: 56.15790,
        lng: 10.20793,
        icon: "coffee",
        routes: { walk: "13 min · 1.0 km", bike: "8 min · 1.2 km", bus: "10 min · 2.5 km", car: "10 min · 2.5 km" }
    }
};

const modeNames = { walk: "Walk", bike: "Bike", bus: "Bus", car: "Car" };

// light grey map tiles from Esri
function addTiles(map) {
    L.tileLayer("https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Base/MapServer/tile/{z}/{y}/{x}", {
        maxZoom: 16,
        attribution: "Map: Esri, HERE, Garmin, © OpenStreetMap contributors"
    }).addTo(map);
}

// round pin in the colour of the place, with its icon
function makePin(key) {
    return L.divIcon({
        className: "",
        html: '<span class="badge badge-' + key + ' map-pin"><span class="icon i-' + places[key].icon + '"></span></span>',
        iconSize: [32, 32],
        iconAnchor: [16, 16]
    });
}


// ---- Route window ----
const routeDialog = document.getElementById("route-dialog");

function openRoute(key) {
    const place = places[key];
    const target = place.lat + "," + place.lng;

    document.getElementById("route-kicker").textContent = place.name + " · " + place.what;
    document.getElementById("route-title").textContent = "Route to " + place.name;

    // one card per way of travelling: icon, name, time · distance
    const modes = document.getElementById("route-modes");
    modes.innerHTML = "";
    for (const mode in place.routes) {
        modes.innerHTML += '<li><span class="icon i-' + mode + '"></span><span><strong>' + modeNames[mode] + "</strong>" + place.routes[mode] + "</span></li>";
    }

    // links to the map apps
    document.getElementById("route-google").href = "https://www.google.com/maps/dir/?api=1&destination=" + target;
    document.getElementById("route-apple").href = "https://maps.apple.com/?daddr=" + target;
    document.getElementById("route-osm").href = "https://www.openstreetmap.org/?mlat=" + place.lat + "&mlon=" + place.lng + "#map=17/" + place.lat + "/" + place.lng;

    routeDialog.showModal();
}


// ---- Home page map with all three places ----
const homeMapBox = document.getElementById("home-map");

if (homeMapBox) {
    const homeMap = L.map(homeMapBox, { scrollWheelZoom: false });
    addTiles(homeMap);

    const bounds = [];
    for (const key in places) {
        const place = places[key];
        const marker = L.marker([place.lat, place.lng], { icon: makePin(key), title: place.name }).addTo(homeMap);
        // names next to the pins only on bigger screens, on phones they overlap
        if (window.innerWidth >= 768) {
            marker.bindTooltip("<strong>" + place.name + "</strong>" + place.what + " · " + place.address, {
                permanent: true,
                direction: "right",
                offset: [18, 0],
                className: "map-label"
            });
        }
        marker.on("click", function () {
            openRoute(key);
        });
        bounds.push([place.lat, place.lng]);
    }
    homeMap.fitBounds(bounds, { paddingTopLeft: [60, 60], paddingBottomRight: [220, 60] });

    // legend buttons open the route too
    document.querySelectorAll(".legend-btn").forEach(function (button) {
        button.addEventListener("click", function () {
            openRoute(button.dataset.place);
        });
    });
}


// ---- Map with one place (Visit info tab) ----
const placeMapBox = document.getElementById("place-map");

if (placeMapBox) {
    const key = document.body.dataset.place;
    const place = places[key];
    const placeMap = L.map(placeMapBox, { scrollWheelZoom: false }).setView([place.lat, place.lng], 16);
    addTiles(placeMap);
    L.marker([place.lat, place.lng], { icon: makePin(key), title: place.name }).addTo(placeMap);

    // tabs.js uses this to redraw the map when the tab opens
    window.placeMap = placeMap;
}
