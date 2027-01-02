# Aurelion Earth Website

Static site for https://aurelion-earth.com/

Deployed on Railway (static Caddy server, auto-deploys from `main`). Old page URLs (about, programs, lpi, teams, contact, year-end-dinner) are small redirect pages.

## Primary school vote (`/vote/`)

`vote/index.html` is one self-contained page (county, district, school, vote, ranking, parents' page). `vote/codes.txt` lists the school codes the counter accepts. Votes are counted by the Railway function `school-vote` in this project: it keeps only a count per school on its volume. Codes and names come from Taiwan's education ministry directory, school year 115.
