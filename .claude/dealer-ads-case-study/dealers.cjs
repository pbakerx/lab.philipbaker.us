// Invented dealership names — no real dealers, no brand words.
const PLACES = ['Lakeside','Prairie Creek','Harbor Point','Red Rock','Cedar Valley','Northgate','Bluebonnet','Summit Ridge','Riverbend','Old Town','Mesa Verde','Pine Hollow','Granite Falls','Willow Bend','Sunset Ridge','Copper Canyon','Bayview','Maple Grove','Stonebridge','Hillcrest','Clearwater','Eagle Pass','Sandpoint','Fox Run','Iron Gate','Silver Lake','Twin Oaks','High Plains','Coral Coast','Elm Street'];
const SUFFIX = ['Motors','Auto Group','Motor Co.','Autoplex','Automotive','Motorcars','Auto Center','Motor Works'];
const DEALERS = PLACES.map((p, i) => ({ id: String(410000 + i * 37), name: `${p} ${SUFFIX[(i * 5) % SUFFIX.length]}` }));
module.exports = { DEALERS };
