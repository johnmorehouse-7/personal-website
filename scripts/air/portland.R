# Rscript scripts/air/portland.R directory-containing-replication-files
# Inputs from edrubin/plant-locations revision 58a4cfd16f15e943d3efdb11e0b37eb5608921b8:
# DataRaw/Census/cb_2016_us_county_500k and DataClean/PlantWind/plant-wind-areas-cb.rds
library(sf)
library(jsonlite)
root <- commandArgs(TRUE)[1]
plant <- subset(readRDS(file.path(root,'plant-wind-areas-cb.rds')), oris==3113)
stopifnot(nrow(plant)==1)
all <- st_read(file.path(root,"cb_2016_us_county_500k.shp"),quiet=TRUE)
co <- st_transform(all[match(c("42095","34041"),all$GEOID),],32618)
river <- st_intersection(st_geometry(co)[1],st_geometry(co)[2])
# Columbia WMA monitor, NJDEP 2017 network plan, p.20
points <- st_as_sf(data.frame(x=c(plant$lon,-75.067815),y=c(plant$lat,40.924580)),
                   coords=c("x","y"),crs=4269)
xy <- st_coordinates(st_transform(points,32618))
print(xy)
print(sqrt(sum((xy[1,]-xy[2,])^2)))
# 90-degree sectors measured counterclockwise from grid north, as in 002b.
sector <- function(offset) {
  a <- (plant$wind_angle_all_ccw+offset+c(-45,45))*pi/180
  tip <- xy[1,]
  corners <- sweep(100000*cbind(-sin(a),cos(a)),2,tip,"+")
  st_sfc(st_polygon(list(unname(rbind(tip,corners,tip)))),crs=32618)
}
shares <- sapply(c(0,180),function(d)
  as.numeric(st_area(st_intersection(st_geometry(co)[1],sector(d)))/st_area(co[1,])))
print(shares)
stopifnot(max(abs(shares-c(plant$downwind_pct_co,plant$upwind_pct_co)))<0.001)
# SVG coordinates relative to the plant, with north up.
project <- function(z) sweep(z[,1:2,drop=FALSE],2,xy[1,],"-") %*% diag(c(0.009,-0.009))
path <- function(g) {
  pts <- st_coordinates(st_simplify(g,dTolerance=15))
  coords <- project(pts)
  groups <- interaction(as.data.frame(pts[,-(1:2),drop=FALSE]),drop=TRUE)
  paste(vapply(split(sprintf("%.2f,%.2f",coords[,1],coords[,2]),groups),
        function(p) paste0("M",paste(p,collapse=" ")),character(1)),collapse="")
}
out <- list(pa=path(st_geometry(co)[1]),nj=path(st_geometry(co)[2]),
            river=path(river),down=path(sector(0)),up=path(sector(180)),
            monitor=as.vector(project(xy)[2,]),angle=270-plant$wind_angle_all_ccw)
write_json(out,'assets/air/portland.json',auto_unbox=TRUE,digits=4)
