const sharp = require("sharp");
const path = require("node:path");

async function exportIcons() {
  for (const name of ["UMAD", "gnes", "MacAdminsPython"]) {
    await sharp(path.join(__dirname, "round5", name + ".png"))
      .resize(256)
      .png()
      .toFile(path.join(__dirname, "../../public", name.toLowerCase() + ".png"));
  }
}
exportIcons().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
