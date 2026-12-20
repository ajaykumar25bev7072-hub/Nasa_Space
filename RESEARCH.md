# Research: Planetary Analog Site Selection Methodology

## Sources Consulted
- NASA Analog Missions (nasa.gov/analog-missions, 2023): 5 hazards of human spaceflight — radiation, isolation/confinement, distance, gravity, hostile/closed environments.
- NASA "10 Things to Know About Planetary Analogs" (science.nasa.gov, 2021).
- NASA Technical Report "Salient Characteristics for Terrestrial Analog Engineering Test Sites" (NTRS 20000105009).
- NASA Mars Exploration Zone / HEM-SAG site selection criteria (2016): scientific interest, ISRU resources (regolith, minerals, volatiles, water ice), accessibility, terrain safety.
- NASA Lunar Site Selection (Moon to Mars Architecture, 2024): surface roughness, slope, lighting, Earth visibility, accessibility.
- NASA Haughton-Mars Project (HMP), Devon Island: impact-crater geology, polar desert, isolation.
- ESA PANGAEA geology training (2016-2024): Ries crater (impact), Lanzarote (volcanic), Lofoten (anorthosite/lunar highlands), Bletterbach (sedimentary).
- Azua-Bustos et al., "The Atacama Desert in Northern Chile as an Analog Model of Mars", Frontiers in Astronomy and Space Sciences, 2022.
- Fernández-Remolar et al., Rio Tinto analog studies.

## Identified Gaps in Original Scoring
Original criteria (terrain, aridity, temperature, isolation, geology) were oversimplified and lacked:
- Radiation environment (cosmic/UV flux similarity)
- Regolith/soil mechanics properties
- Volatile resource availability (water ice)
- Atmospheric pressure analogs (not added — Earth cannot match Mars 0.6 kPa; not discriminative)
- Accessibility/logistics (mission-planning dimension, not intrinsic similarity; excluded from fidelity score but noted in limitations)

## New Criteria Added
1. **Radiation Environment** — similarity of surface radiation/UV exposure to target body.
2. **Regolith Properties** — soil mechanics, grain size, mineralogy of surface material.
3. **Volatile Resources** — availability of water ice/volatiles analogous to target polar deposits.

Existing criteria renamed to scientific terminology:
- terrain → Terrain Fidelity
- aridity → Aridity Index
- temperatureExtremes → Thermal Extremes
- isolation → Isolation Index
- geologySimilarity → Lithology Match

## Confidence Score
Each site carries a `dataQuality` (0-1) metadata value derived from the density of published field studies. Exposed as a 0-100 confidence badge in the details panel.

## Scientific References & Mission History
Each site now includes `scientificReferences`, `missionHistory`, `keyFeatures`, and `limitations` fields grounded in the publications above.
EOF