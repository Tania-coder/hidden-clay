// map.js – the map on the home page and on the "Visit info" tabs.
// Uses the Leaflet library (loaded in the HTML before this file).

// the three places: position, icon and travel times from Aarhus H
const places = {
    ukh: {
        name: "UKH",
        what: "Make",
        address: "Grethe Scheuers Allé 5B",
        lat: 56.15914,
        lng: 10.18650,
        icon: "amphora",
        routes: { walk: ["25 min", "1.9 km"], bike: ["12 min", "2.0 km"], bus: ["15 min", "2.0 km"], car: ["8 min", "2.0 km"] }
    },
    cs: {
        name: "Creative Space",
        what: "Paint",
        address: "Studsgade 7",
        lat: 56.15935,
        lng: 10.20980,
        icon: "paintbrush",
        routes: { walk: ["16 min", "1.2 km"], bike: ["8 min", "1.4 km"], bus: ["10 min", "1.6 km"], car: ["7 min", "1.6 km"] }
    },
    lertoj: {
        name: "Lertøj",
        what: "Buy",
        address: "Badstuegade 4",
        lat: 56.15790,
        lng: 10.20793,
        icon: "coffee",
        routes: { walk: ["13 min", "1.0 km"], bike: ["8 min", "1.2 km"], bus: ["10 min", "2.5 km"], car: ["10 min", "2.5 km"] }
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

// "Make · Grethe Scheuers Allé 5B" in the chosen language
function labelText(place) {
    return "<strong>" + place.name + "</strong><span>" + t(place.what + " · " + place.address) + "</span>";
}


// ---- Home page map with all three places ----
const homeMapBox = document.getElementById("home-map");

if (homeMapBox) {
    const homeMap = L.map(homeMapBox, { scrollWheelZoom: false });
    addTiles(homeMap);

    const markers = {};
    const bounds = [];
    let chosen = null;

    for (const key in places) {
        const place = places[key];
        const marker = L.marker([place.lat, place.lng], { icon: makePin(key), title: place.name }).addTo(homeMap);
        // names next to the pins only on bigger screens, on phones they overlap
        if (window.innerWidth >= 768) {
            marker.bindTooltip(labelText(place), {
                permanent: true,
                direction: "left",
                offset: [-20, 0],
                className: "map-label"
            });
        }
        marker.on("click", function () {
            showRoute(key);
        });
        markers[key] = marker;
        bounds.push([place.lat, place.lng]);
    }
    homeMap.fitBounds(bounds, { paddingTopLeft: [260, 60], paddingBottomRight: [60, 60] });

    const routePlace = document.getElementById("route-place");
    const routeActions = document.getElementById("route-actions");
    const routeModes = document.getElementById("route-modes");
    const legendButtons = document.querySelectorAll(".legend-btn");

    // the chosen place: big name, buttons and the 4 ways to get there
    function showRoute(key) {
        chosen = key;
        const place = places[key];

        routePlace.textContent = place.name;
        routePlace.hidden = false;
        routeActions.hidden = false;

        routeModes.innerHTML = "";
        for (const mode in place.routes) {
            routeModes.innerHTML += '<li><span class="icon i-' + mode + '"></span><strong>' + place.routes[mode][0] +
                '</strong><small>' + place.routes[mode][1] + '</small><span class="visually-hidden">' + t(modeNames[mode]) + "</span></li>";
        }
        routeModes.hidden = false;

        legendButtons.forEach(function (button) {
            button.setAttribute("aria-pressed", button.dataset.place === key ? "true" : "false");
        });
        for (const other in markers) {
            markers[other].getElement().classList.toggle("is-dim", other !== key);
        }
    }

    // back to the map with all three places
    function hideRoute() {
        chosen = null;
        routePlace.hidden = true;
        routeActions.hidden = true;
        routeModes.hidden = true;
        legendButtons.forEach(function (button) {
            button.setAttribute("aria-pressed", "false");
        });
        for (const key in markers) {
            markers[key].getElement().classList.remove("is-dim");
        }
    }

    legendButtons.forEach(function (button) {
        button.addEventListener("click", function () {
            showRoute(button.dataset.place);
        });
    });

    document.getElementById("route-back").addEventListener("click", hideRoute);

    // "Open in maps" opens a small window with the 3 map apps
    document.getElementById("route-open").addEventListener("click", function () {
        const place = places[chosen];
        const target = place.lat + "," + place.lng;
        document.getElementById("route-kicker").textContent = t("Route to " + place.name);
        document.getElementById("route-google").href = "https://www.google.com/maps/dir/?api=1&destination=" + target;
        document.getElementById("route-apple").href = "https://maps.apple.com/?daddr=" + target;
        document.getElementById("route-osm").href = "https://www.openstreetmap.org/?mlat=" + place.lat + "&mlon=" + place.lng + "#map=17/" + place.lat + "/" + place.lng;
        document.getElementById("route-dialog").showModal();
    });

    // labels again in the new language
    document.addEventListener("langchange", function () {
        for (const key in markers) {
            if (markers[key].getTooltip()) {
                markers[key].setTooltipContent(labelText(places[key]));
            }
        }
        if (chosen) {
            showRoute(chosen);
        }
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
