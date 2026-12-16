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
        label: "left",
        routes: { walk: ["25 min", "1.9 km"], bike: ["12 min", "2.0 km"], bus: ["15 min", "2.0 km"], car: ["8 min", "2.0 km"] }
    },
    cs: {
        name: "Creative Space",
        what: "Paint",
        address: "Studsgade 7",
        lat: 56.15935,
        lng: 10.20980,
        icon: "paintbrush",
        label: "right",
        routes: { walk: ["16 min", "1.2 km"], bike: ["8 min", "1.4 km"], bus: ["10 min", "1.6 km"], car: ["7 min", "1.6 km"] }
    },
    lertoj: {
        name: "Lertøj",
        what: "Buy",
        address: "Badstuegade 4",
        lat: 56.15790,
        lng: 10.20793,
        icon: "coffee",
        label: "left",
        routes: { walk: ["13 min", "1.0 km"], bike: ["8 min", "1.2 km"], bus: ["10 min", "2.5 km"], car: ["10 min", "2.5 km"] }
    }
};

const modeNames = { walk: "Walk", bike: "Bike", bus: "Bus", car: "Car" };

// the route starts at Aarhus H (main station), the times above are from there
const start = { lat: 56.15030, lng: 10.20450 };

// free route service from OpenStreetMap (bus uses the road network)
const profiles = { walk: "routed-foot", bike: "routed-bike", bus: "routed-car", car: "routed-car" };

// mode names for the map app links
const appModes = { walk: "walking", bike: "bicycling", bus: "transit", car: "driving" };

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
                direction: place.label,
                offset: place.label === "left" ? [-20, 0] : [20, 0],
                className: "map-label"
            });
        }
        marker.on("click", function () {
            showRoute(key);
        });
        markers[key] = marker;
        bounds.push([place.lat, place.lng]);
    }
    homeMap.fitBounds(bounds, { paddingTopLeft: [260, 60], paddingBottomRight: [220, 60] });

    const routePlace = document.getElementById("route-place");
    const routeActions = document.getElementById("route-actions");
    const routeModes = document.getElementById("route-modes");
    const legendButtons = document.querySelectorAll(".legend-btn");

    // line of the route and the "You are here" pin
    let routeLine = null;
    let chosenMode = "walk";
    const startPin = L.marker([start.lat, start.lng], {
        icon: L.divIcon({ className: "", html: '<span class="start-pin"></span>', iconSize: [14, 14], iconAnchor: [7, 7] }),
        title: "Aarhus H"
    });

    // ask the route service for the way there and draw it on the map
    function drawRoute(key, mode) {
        const place = places[key];
        if (routeLine) {
            routeLine.remove();
        }
        // a straight line first, so something is shown at once
        routeLine = L.polyline([[start.lat, start.lng], [place.lat, place.lng]], { className: "route-line is-loading" }).addTo(homeMap);
        startPin.addTo(homeMap).bindTooltip(t("You are here"), { permanent: true, direction: "right", offset: [10, 0], className: "start-label" });
        homeMap.fitBounds([[start.lat, start.lng], [place.lat, place.lng]], { padding: [160, 50] });

        const url = "https://routing.openstreetmap.de/" + profiles[mode] + "/route/v1/driving/" +
            start.lng + "," + start.lat + ";" + place.lng + "," + place.lat + "?overview=full&geometries=geojson";
        fetch(url)
            .then(function (response) {
                return response.json();
            })
            .then(function (data) {
                // only draw it if the person has not chosen something else meanwhile
                if (chosen !== key || chosenMode !== mode || !data.routes) {
                    return;
                }
                const points = data.routes[0].geometry.coordinates.map(function (point) {
                    return [point[1], point[0]];
                });
                routeLine.remove();
                routeLine = L.polyline(points, { className: "route-line" }).addTo(homeMap);
                homeMap.fitBounds(routeLine.getBounds(), { padding: [160, 50] });
            })
            .catch(function () {
                // no internet or the service is down: the straight line stays
            });
    }

    // one card per way of travelling, the chosen one is dark red
    function showModes(key) {
        const place = places[key];
        routeModes.innerHTML = "";
        for (const mode in place.routes) {
            const item = document.createElement("li");
            item.innerHTML = '<button type="button" aria-pressed="' + (mode === chosenMode) + '">' +
                '<span class="icon i-' + mode + '"></span><strong>' + place.routes[mode][0] + "</strong><small>" +
                place.routes[mode][1] + '</small><span class="visually-hidden">' + t(modeNames[mode]) + "</span></button>";
            item.querySelector("button").addEventListener("click", function () {
                chosenMode = mode;
                showModes(key);
                drawRoute(key, mode);
            });
            routeModes.appendChild(item);
        }
    }

    // the chosen place: big name, buttons and the 4 ways to get there
    const mapSection = document.getElementById("map");

    function showRoute(key) {
        const sameBefore = chosen === key;
        chosen = key;
        const place = places[key];

        // phones: the map opens full screen with the route card at the bottom
        mapSection.classList.add("is-route");
        document.body.classList.add("route-open");

        routePlace.textContent = place.name;
        routePlace.hidden = false;
        routeActions.hidden = false;
        routeModes.hidden = false;
        showModes(key);
        homeMap.invalidateSize();
        if (!sameBefore) {
            drawRoute(key, chosenMode);
        }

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
        mapSection.classList.remove("is-route");
        document.body.classList.remove("route-open");
        homeMap.invalidateSize();
        if (routeLine) {
            routeLine.remove();
        }
        startPin.remove();
        homeMap.fitBounds(bounds, { paddingTopLeft: [260, 60], paddingBottomRight: [220, 60] });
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
        document.getElementById("route-google").href = "https://www.google.com/maps/dir/?api=1&destination=" + target + "&travelmode=" + appModes[chosenMode];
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
            startPin.setTooltipContent(t("You are here"));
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
