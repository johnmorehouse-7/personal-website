# From the site root, run Rscript scripts/air/data.R /path/to/downloads
# Download hysplit-{source-departures,destination}.fst from DataClean/hysplit-completed/final
# https://github.com/edrubin/plant-locations/tree/58a4cfd16f15e943d3efdb11e0b37eb5608921b8
library(fst)
library(jsonlite)
root <- commandArgs(TRUE)[1]
source_data <- read_fst(file.path(root,"hysplit-source-departures.fst"))
dest <- read_fst(file.path(root,"hysplit-destination.fst"))
dest$state <- substr(dest$county,1,2)
out <- list()
for (m in c(1,7)) {
  src <- subset(source_data,mo==m & hour<=6)
  src <- src[order(src$hour),]
  stopifnot(all(src$hour==1:6))
  for (p in c("so2","nox")) {
    share <- function(area) c(0,100*src[[paste0("pct_out_",area,"_",p)]])
    d <- subset(dest,mo==m)
    mass <- d[[paste0("mass_",p)]]
    # Pool modeled particle mass across all destination counties and hours.
    imported <- 100*tapply(mass*(1-d$own_state),d$state,sum)/tapply(mass,d$state,sum)
    out[[paste0(m,p)]] <- list(county=share("county"),state=share("state"),
      imports=as.list(imported))
  }
}
write_json(out,"static/air/transport.json",digits=3,auto_unbox=TRUE)
