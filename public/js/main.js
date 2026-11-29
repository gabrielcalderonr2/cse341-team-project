// Load trips dynamically and filter them by region and season.
const hookTripsCatalog = async () => {
    const listEl = document.getElementById('trips-list');
    const templateEl = document.getElementById('trip-card-template');
    const loadingEl = document.getElementById('trips-loading');
    const errorEl = document.getElementById('trips-error');
    const emptyEl = document.getElementById('trips-empty');
    const regionSelect = document.getElementById('region-filter');
    const seasonSelect = document.getElementById('season-filter');

    if (!listEl || !templateEl) {
        return;
    }

    let trips = [];

    const renderTrips = () => {
        const selectedRegion = regionSelect.value;
        const selectedSeason = seasonSelect.value;

        const filteredTrips = trips.filter((trip) => {
            const matchesRegion =
                selectedRegion === 'all' || trip.region === selectedRegion;

            const matchesSeason =
                selectedSeason === 'all' || trip.bestSeason === selectedSeason;

            return matchesRegion && matchesSeason;
        });

        const fragment = document.createDocumentFragment();

        filteredTrips.forEach((trip) => {
            const card = templateEl.content.cloneNode(true);

            card.querySelector('[data-field="name"]').textContent = trip.name;
            card.querySelector('[data-field="region"]').textContent = trip.region;
            card.querySelector('[data-field="startStation"]').textContent =
                trip.startStation;
            card.querySelector('[data-field="endStation"]').textContent =
                trip.endStation;
            card.querySelector('[data-field="duration"]').textContent =
                trip.duration;
            card.querySelector('[data-field="distance"]').textContent =
                trip.distance;
            card.querySelector('[data-field="description"]').textContent =
                trip.description;

            const seasonBadge = card.querySelector('[data-field="season"]');
            seasonBadge.textContent = `Best in ${trip.bestSeason}`;
            seasonBadge.classList.add(`season-${trip.bestSeason}`);

            const highlightsList = card.querySelector(
                '[data-field="highlights"]'
            );

            trip.highlights.forEach((highlight) => {
                const tag = document.createElement('span');
                tag.className = 'highlight-tag';
                tag.textContent = highlight;
                highlightsList.appendChild(tag);
            });

            card.querySelector('[data-field="detailsLink"]').href =
                `/trips/${encodeURIComponent(trip.id)}`;

            fragment.appendChild(card);
        });

        listEl.replaceChildren(fragment);

        if (emptyEl) {
            emptyEl.hidden = filteredTrips.length > 0;
        }
    };

    try {
        const response = await fetch('/api/trips');

        if (!response.ok) {
            throw new Error(`Failed to load trips (${response.status})`);
        }

        trips = await response.json();

        const regions = [...new Set(trips.map((trip) => trip.region))];
        const seasons = [...new Set(trips.map((trip) => trip.bestSeason))];

        regions.sort().forEach((region) => {
            const option = document.createElement('option');
            option.value = region;
            option.textContent =
                region.charAt(0).toUpperCase() + region.slice(1);
            regionSelect.appendChild(option);
        });

        seasons.sort().forEach((season) => {
            const option = document.createElement('option');
            option.value = season;
            option.textContent =
                season.charAt(0).toUpperCase() + season.slice(1);
            seasonSelect.appendChild(option);
        });

        regionSelect.addEventListener('change', renderTrips);
        seasonSelect.addEventListener('change', renderTrips);

        renderTrips();

        if (loadingEl) {
            loadingEl.hidden = true;
        }
    } catch (error) {
        console.error('Error loading trips:', error);

        if (loadingEl) {
            loadingEl.hidden = true;
        }

        if (errorEl) {
            errorEl.hidden = false;
            errorEl.textContent =
                'Unable to load trips right now. Please try again later.';
        }
    }
};



const hookTrainsCatalog = async () => {
    const listEl = document.getElementById('trains-list');
    const templateEl = document.getElementById('train-card-template');
    const loadingEl = document.getElementById('trains-loading');
    const errorEl = document.getElementById('trains-error');
    const emptyEl = document.getElementById('trains-empty');
    const paginationEl = document.getElementById('trains-pagination');

    const searchForm = document.getElementById('trains-search-form');
    const searchInput = document.getElementById('trains-search');
    const typeSelect = document.getElementById('trains-type');
    const operatorSelect = document.getElementById('trains-operator');
    const sortSelect = document.getElementById('trains-sort');
    const orderSelect = document.getElementById('trains-order');
    const resetButton = document.getElementById('trains-reset');

    if (
        !listEl || !templateEl || !searchForm ||
        !searchInput || !typeSelect || !operatorSelect ||
        !sortSelect || !orderSelect
    ) {
        return;
    }

    let currentPage = 1;
    const limit = 10;

    const loadTrains = async (page = 1) => {
        try {
            if (loadingEl) loadingEl.hidden = false;
            if (errorEl) errorEl.hidden = true;
            if (emptyEl) emptyEl.hidden = true;

            const params = new URLSearchParams({
                page: String(page),
                limit: String(limit),
                sort: sortSelect.value,
                order: orderSelect.value
            });

            if (searchInput.value.trim()) {
                params.set('q', searchInput.value.trim());
            }

            if (typeSelect.value) {
                params.set('type', typeSelect.value);
            }

            if (operatorSelect.value) {
                params.set('operator', operatorSelect.value);
            }

            const response = await fetch(`/api/trains?${params.toString()}`);

            if (!response.ok) {
                throw new Error(`Failed to load trains (${response.status})`);
            }

            const payload = await response.json();
            const trains = payload.trains || [];
            const pagination = payload.pagination;
            const fragment = document.createDocumentFragment();

            trains.forEach((train) => {
                const card = templateEl.content.cloneNode(true);
                const imageEl = card.querySelector('[data-field="image"]');

                imageEl.src = train.imageUrl;
                imageEl.alt = train.imageAlt || `${train.name} train`;

                card.querySelector('[data-field="name"]').textContent = train.name;
                card.querySelector('[data-field="operator"]').textContent = train.operator;
                card.querySelector('[data-field="type"]').textContent = train.type;
                card.querySelector('[data-field="speed"]').textContent =
                    `${train.maxSpeedKmh} km/h`;
                card.querySelector('[data-field="seats"]').textContent =
                    `${train.capacity} seats`;
                card.querySelector('[data-field="power"]').textContent = train.powerSource;
                card.querySelector('[data-field="description"]').textContent =
                    train.description;
                card.querySelector('[data-field="best-for"]').textContent =
                    train.bestFor;

                fragment.appendChild(card);
            });

            listEl.replaceChildren(fragment);
            currentPage = pagination.currentPage;

            if (emptyEl) {
                emptyEl.hidden = trains.length > 0;
            }

            if (paginationEl) {
                paginationEl.replaceChildren();

                const previousButton = document.createElement('button');
                previousButton.textContent = 'Previous';
                previousButton.disabled = currentPage <= 1;
                previousButton.addEventListener('click', () => {
                    loadTrains(currentPage - 1);
                });

                const pageInfo = document.createElement('span');
                pageInfo.textContent =
                    ` Page ${pagination.currentPage} of ${pagination.totalPages} `;

                const nextButton = document.createElement('button');
                nextButton.textContent = 'Next';
                nextButton.disabled =
                    currentPage >= pagination.totalPages;
                nextButton.addEventListener('click', () => {
                    loadTrains(currentPage + 1);
                });

                paginationEl.append(
                    previousButton,
                    pageInfo,
                    nextButton
                );
            }
        } catch (error) {
            console.error('Error loading trains:', error);

            if (errorEl) {
                errorEl.hidden = false;
                errorEl.textContent =
                    'Unable to load trains right now. Please try again in a moment.';
            }
        } finally {
            if (loadingEl) loadingEl.hidden = true;
        }
    };

    searchForm.addEventListener('submit', (event) => {
        event.preventDefault();
        loadTrains(1);
    });

    if (resetButton) {
        resetButton.addEventListener('click', () => {
            searchForm.reset();
            loadTrains(1);
        });
    }

    await loadTrains(currentPage);
};


// Load schedules dynamically when a month is selected.
const hookScheduleMonths = () => {
    const monthsContainer = document.getElementById('operating-months');
    const schedulesGrid = document.getElementById('schedules-grid');

    if (!monthsContainer || !schedulesGrid) {
        return;
    }

    const tripId = monthsContainer.dataset.tripId;
    const monthButtons = monthsContainer.querySelectorAll('[data-month]');

    const loadSchedules = async (month) => {
        schedulesGrid.innerHTML = '<p>Loading schedules...</p>';

        try {
            const response = await fetch(
                `/api/trips/${encodeURIComponent(tripId)}/schedules?month=${encodeURIComponent(month)}`
            );

            if (!response.ok) {
                throw new Error(`Failed to load schedules (${response.status})`);
            }

            const schedules = await response.json();

            if (!schedules.length) {
                schedulesGrid.innerHTML = '<p>No schedules available for this month.</p>';
                return;
            }

            schedulesGrid.replaceChildren();

            schedules.forEach((schedule) => {
                const card = document.createElement('div');
                card.className = 'schedule-card';

                const times = document.createElement('div');
                times.className = 'schedule-times';

                const departure = document.createElement('div');
                departure.className = 'time-block';

                const departureLabel = document.createElement('span');
                departureLabel.className = 'time-label';
                departureLabel.textContent = 'Departs';

                const departureTime = document.createElement('span');
                departureTime.className = 'time-value';
                departureTime.textContent = schedule.departureTime;

                departure.append(departureLabel, departureTime);

                const arrow = document.createElement('span');
                arrow.className = 'time-arrow';
                arrow.textContent = '→';

                const arrival = document.createElement('div');
                arrival.className = 'time-block';

                const arrivalLabel = document.createElement('span');
                arrivalLabel.className = 'time-label';
                arrivalLabel.textContent = 'Arrives';

                const arrivalTime = document.createElement('span');
                arrivalTime.className = 'time-value';
                arrivalTime.textContent = schedule.arrivalTime;

                arrival.append(arrivalLabel, arrivalTime);

                times.append(departure, arrow, arrival);

                const days = document.createElement('div');
                days.className = 'schedule-days';

                schedule.daysOfWeek.forEach((day) => {
                    const badge = document.createElement('span');
                    badge.className = 'day-badge';
                    badge.textContent = day.substring(0, 3);
                    days.appendChild(badge);
                });

                const bookLink = document.createElement('a');
                bookLink.className = 'book-btn';
                bookLink.href = `/trips/booking/${encodeURIComponent(schedule.id)}`;
                bookLink.textContent = 'Book Now';

                card.append(times, days, bookLink);
                schedulesGrid.appendChild(card);
            });
        } catch (error) {
            console.error('Error loading schedules:', error);
            schedulesGrid.innerHTML =
                '<p>Unable to load schedules. Please try again.</p>';
        }
    };

    monthButtons.forEach((button) => {
        button.addEventListener('click', () => {
            const month = button.dataset.month;

            monthButtons.forEach((item) => {
                item.classList.remove('active');
            });

            button.classList.add('active');
            loadSchedules(month);
        });
    });
    // Load schedules for the first available month by default.
if (monthButtons.length > 0) {
    const firstMonthButton = monthButtons[0];

    firstMonthButton.classList.add('active');
    loadSchedules(firstMonthButton.dataset.month);
}
};

function hookStationDetails() {
    const stationsContainer = document.querySelector('.route-stations');

    if (!stationsContainer) return;

    stationsContainer.addEventListener('click', async (event) => {
        const button = event.target.closest('.station-details-toggle');

        if (!button) return;

        const stationId = button.dataset.stationId;
        const detailsContainer = button.nextElementSibling;

        if (!stationId || !detailsContainer) return;

        const isExpanded = button.getAttribute('aria-expanded') === 'true';

        if (isExpanded) {
            detailsContainer.hidden = true;
            button.setAttribute('aria-expanded', 'false');
            button.textContent = 'View Station Details';
            return;
        }

        detailsContainer.hidden = false;
        button.setAttribute('aria-expanded', 'true');
        button.textContent = 'Hide Station Details';

        if (detailsContainer.dataset.loaded === 'true') return;

        detailsContainer.textContent = 'Loading station details...';

        try {
            const response = await fetch(
                `/api/stations/${encodeURIComponent(stationId)}`
            );

            if (!response.ok) {
                throw new Error('Failed to load station details');
            }

            const station = await response.json();

            detailsContainer.replaceChildren();

            const description = document.createElement('p');
            description.textContent = station.description;

            const prefecture = document.createElement('p');
            prefecture.textContent = `Prefecture: ${station.prefecture}`;

            const region = document.createElement('p');
            region.textContent = `Region: ${station.region}`;

            const facilitiesTitle = document.createElement('p');
            facilitiesTitle.textContent = 'Facilities:';

            const facilitiesList = document.createElement('ul');

            station.facilities.forEach((facility) => {
                const item = document.createElement('li');
                item.textContent = facility;
                facilitiesList.appendChild(item);
            });

            detailsContainer.append(
                description,
                prefecture,
                region,
                facilitiesTitle,
                facilitiesList
            );

            detailsContainer.dataset.loaded = 'true';
        } catch (error) {
            console.error('Error loading station details:', error);
            detailsContainer.textContent =
                'Unable to load station details. Please try again.';
            detailsContainer.dataset.loaded = 'false';
        }
    });
}

document.addEventListener('DOMContentLoaded', () => {
    hookTripsCatalog();
    hookTrainsCatalog();
    hookScheduleMonths();
    hookBookingsCatalog();
    hookStationDetails();
});

// Load bookings dynamically for the administration page.
const hookBookingsCatalog = async () => {
    const listEl = document.getElementById('bookings-list');
    const templateEl = document.getElementById('booking-card-template');
    const loadingEl = document.getElementById('bookings-loading');
    const errorEl = document.getElementById('bookings-error');
    const emptyEl = document.getElementById('bookings-empty');

    if (!listEl || !templateEl) {
        return;
    }

    try {
        const response = await fetch('/api/bookings');

        if (!response.ok) {
            throw new Error(`Failed to load bookings (${response.status})`);
        }

        const bookings = await response.json();
        const fragment = document.createDocumentFragment();

        if (!bookings.length) {
            if (emptyEl) {
                emptyEl.hidden = false;
            }
        } else {
            bookings.forEach((booking) => {
                const card = templateEl.content.cloneNode(true);

                card.querySelector('[data-field="id"]').textContent = booking.id;
                card.querySelector('[data-field="ticketClass"]').textContent =
                    booking.ticketClass;
                card.querySelector('[data-field="tripId"]').textContent =
                    booking.tripId;
                card.querySelector('[data-field="scheduleId"]').textContent =
                    booking.scheduleId;
                card.querySelector('[data-field="selectedDay"]').textContent =
                    booking.selectedDay;
                card.querySelector('[data-field="passengerCount"]').textContent =
                    booking.passengers.length;
                card.querySelector('[data-field="createdAt"]').textContent =
                    new Date(booking.createdAt).toLocaleString();

                const passengersList = card.querySelector(
                    '[data-field="passengers"]'
                );

                booking.passengers.forEach((passenger) => {
                    const item = document.createElement('li');
                    item.textContent =
                        `${passenger.firstName} ${passenger.lastName} - ` +
                        `${passenger.email} - ${passenger.phone}`;
                    passengersList.appendChild(item);
                });

                fragment.appendChild(card);
            });

            listEl.replaceChildren(fragment);
        }

        if (loadingEl) {
            loadingEl.hidden = true;
        }
    } catch (error) {
        console.error('Error loading bookings:', error);

        if (loadingEl) {
            loadingEl.hidden = true;
        }

        if (errorEl) {
            errorEl.hidden = false;
            errorEl.textContent =
                'Unable to load bookings right now. Please try again later.';
        }
    }
};

