# Aurelion Earth Website

Static site for https://aurelion-earth.com/

Deployed on Railway (static Caddy server, auto-deploys from `main`). Old page URLs (about, programs, lpi, teams, contact, year-end-dinner) are small redirect pages.

## Primary school vote (`/vote/`)

`vote/index.html` is one self-contained page (place, area, school, vote, ranking, parents' page). `vote/codes.txt` lists the school codes the counter accepts. Votes are counted by the Railway function `school-vote` in this project: it keeps only a count per school on its volume. Votes from the comments of the two school films are a fixed table in that function (`MOVED`, school codes and counts only), added when the ranking is read, so a restart never adds them twice. Schools: Taiwan 2,609 (education ministry directory, school year 115), Malaysia 1,303 Chinese primary schools (Chinese Wikipedia state lists, August 2026), Hong Kong 585 (Education Bureau district lists, 30 November 2026), Singapore 182 (education ministry data, 17 April 2026), Macau 66 (Education and Youth Development Bureau school list and 2027/2028 admission pages, 31 December 2026; special schools left out). Each place has its own ranking; `#tw`, `#my`, `#hk`, `#sg` and `#mo` open a place directly.
