import { FFmpeg } from "https://unpkg.com/@ffmpeg/ffmpeg@0.12.6/dist/esm/index.js"
import { fetchFile } from "https://unpkg.com/@ffmpeg/util@0.12.1/dist/esm/index.js"

const ffmpeg = new FFmpeg()

const fileInput = document.getElementById("fileInput")
const formatSelect = document.getElementById("formatSelect")
const convertBtn = document.getElementById("convertBtn")
const progressBar = document.getElementById("progressBar")
const status = document.getElementById("status")
const downloadLink = document.getElementById("downloadLink")

convertBtn.onclick = async () => {
  const file = fileInput.files[0]
  const format = formatSelect.value

  if (!file || !format) {
    alert("Select file and output format")
    return
  }

  status.textContent = "Loading engine..."
  progressBar.style.width = "0%"
  downloadLink.hidden = true

  if (!ffmpeg.loaded) {
    await ffmpeg.load({
      coreURL: "https://unpkg.com/@ffmpeg/core@0.12.6/dist/esm/ffmpeg-core.js"
    })
  }

  ffmpeg.on("progress", ({ progress }) => {
    const percent = Math.round(progress * 100)
    progressBar.style.width = percent + "%"
    status.textContent = `Converting… ${percent}%`
  })

  const inputName = file.name
  const outputName = `output.${format}`

  await ffmpeg.writeFile(inputName, await fetchFile(file))
  await ffmpeg.exec(["-i", inputName, outputName])

  const data = await ffmpeg.readFile(outputName)

  const url = URL.createObjectURL(new Blob([data.buffer]))

  downloadLink.href = url
  downloadLink.download = outputName
  downloadLink.hidden = false
  downloadLink.textContent = "Download Converted File"

  status.textContent = "Done ✔"
}
