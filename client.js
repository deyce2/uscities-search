/*
 * ================================================================
 * EECE/CS 3093C Software Engineering -- Lab 4
 * client.js
 * Code complete implementation by Chandon Dey
 * ================================================================
 */

// DOM references
var searchInput = document.getElementById('search-input');
var searchBtnElm = document.getElementById('search-button');
var responsesElm = document.getElementById('responses');

// Azure microservice URL from Task 1
const BASE_URL =
    "https://deyce2-uscities-microservices-ajgyd8cqaqbugzgx.eastus2-01.azurewebsites.net";

// Debounce timer
var debounceTimer = null;

// Used to prevent stale results
var latestRequest = 0;

if (!searchInput) {
    console.log("Error in getting 'search-input' input");
}

if (!searchBtnElm) {
    console.log("Error in getting 'search-button' button");
}

if (!responsesElm) {
    console.log("Error in getting 'responses'");
}

// Search button
searchBtnElm.addEventListener('click', function() {
    clearTimeout(debounceTimer);

    search();

    searchInput.value = '';
});

// Instant search
searchInput.addEventListener('keyup', function(event) {

    // Explicit Enter search
    if (event.key === 'Enter') {
        clearTimeout(debounceTimer);

        search();

        searchInput.value = '';

        return;
    }

    clearTimeout(debounceTimer);

    var query = searchInput.value.trim();

    // At least 2 characters required
    if (query.length < 2) {
        responsesElm.innerHTML = '';
        return;
    }

    // Wait 300 ms after last keystroke
    debounceTimer = setTimeout(search, 300);
});

// Search Azure microservice
async function search() {

    const query = searchInput.value.trim();

    if (!query) {
        return;
    }

    console.log(`Debug>query: ${query}`);

    const requestId = ++latestRequest;

    try {

        const response = await fetch(
            `${BASE_URL}/uscities-search/${encodeURIComponent(query)}`
        );

        if (!response.ok) {
            throw new Error(
                `Unexpected status ${response.status}`
            );
        }

        const data = await response.json();

        if (!Array.isArray(data)) {
            throw new Error('Malformed response');
        }

        // Prevent an old request from overwriting newer results
        if (requestId !== latestRequest) {
            return;
        }

        displaySearch(data);

    } catch (err) {

        // Ignore stale errors
        if (requestId !== latestRequest) {
            return;
        }

        console.log(
            `Debug>search error: ${err.message}`
        );

        responsesElm.textContent =
            'Error: could not load results.';
    }
}

// Sanitize database data before placing it in HTML
function data_sanitize(v) {

    return DOMPurify.sanitize(
        typeof v === 'string' ? v : ''
    );
}

// Convert JSON results into styled HTML list
function json2htmllist(data) {

    if (!Array.isArray(data) || data.length === 0) {
        return "No cities found";
    }

    var items = data.map(function(c) {

        return '<li class="city-card">' +
            '<strong>' +
            data_sanitize(c.city) +
            '</strong>, ' +
            data_sanitize(c.state_name) +
            ' <span class="zips">' +
            data_sanitize(c.zips) +
            '</span>' +
            '</li>';

    }).join('');

    return '<ul class="city-list">' +
        items +
        '</ul>';
}

// Display results
function displaySearch(data) {

    if (!responsesElm) {
        console.log(
            'Error in getting "responses"'
        );

        return;
    }

    responsesElm.innerHTML =
        json2htmllist(data);
}