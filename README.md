# Bajpai Family Tree

An interactive five-generation digital **Vanshavali** (*वाजपेयी वंशवृक्ष*) preserving the lineage of **RudaRam Bajpai** across the **Rauti Ram Bajpai** (Elder) and **Ramashree Bajpai** (Younger) branches.

## Features
- **Interactive Chart View**: Drag to pan, scroll/pinch to zoom, fit to screen, and expand or collapse individual branches.
- **Lineage Highlighting**: Hover or select any family member to trace their direct ancestry back to RudaRam Bajpai and view immediate relatives.
- **Search & Filters**: Instantly search by name, nickname, location, or profession (with parent & generation disambiguation for shared names like *Anand Bajpai* and *Keshav*). Filter by branch, profession, or remembered members.
- **Spouse Pairing**: Visually links married couples (`Anand Bajpai` & `Sudha Bajpai`) with their children descending from the union.
- **Member Detail Panel**: View full details, clickable lineage breadcrumbs, parents, spouse, siblings, children, and branch focus controls.
- **Directory & Print View**: Switch to a clean, archival generational outline suitable for reading on mobile or printing/saving as PDF.

## Running Locally
This is a zero-build static web app (HTML, CSS, and vanilla JavaScript). Open `index.html` in any browser or serve the directory locally:

```bash
python3 -m http.server 8000
```

## Updating Family Records
All family members and relationships live in [`data.js`](data.js). Each person has a unique `id`, so family members with shared names are cleanly distinguished.

---
*Compiled from handwritten family records by Srijan.*
