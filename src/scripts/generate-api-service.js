import http from "node:http"
import https from "node:https"
import { writeFile, rm } from "node:fs"
import { emptydir } from "fs-extra"
import { join, dirname } from "node:path"
import { generate } from "openapi-typescript-codegen"
import { fileURLToPath } from "url"

import { config } from "dotenv"

// Définir __dirname pour les modules ES
const __filename = fileURLToPath(import.meta.url)
const __dirname = dirname(__filename)

console.log("__dirname", __dirname)

// Charger les variables d'environnement depuis le fichier .env à la racine du projet
config({ path: join(__dirname, "..", "..", ".env") })

const openAPIfilename = "openapi"

const getAPIAccessToken = () =>
  new Promise((resolve, reject) => {
    console.log("retrieving access token ...")
    console.log(process.env.OPENAPI_HOST)
    console.log(process.env.OPENAPI_PORT)
    console.log(process.env.OPENAPI_PROTOCOL)

    const postData = JSON.stringify({
      username: process.env.OPENAPI_USER,
      password: process.env.OPENAPI_PASSWORD,
    })

    const webClient = process.env.OPENAPI_PROTOCOL === "HTTP" ? http : https

    const req = webClient.request(
      {
        hostname: process.env.OPENAPI_HOST,
        port: process.env.OPENAPI_PORT,
        path: "/api/auth/token/",
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Content-Length": Buffer.byteLength(postData),
        },
      },
      res => {
        res.on("data", d => {
          resolve(JSON.parse(d)?.access)
        })
      }
    )

    console.log("req", req.host)

    req.on("error", e => {
      reject(e)
    })

    req.write(postData)
    req.end()
  })

const getAPISchemaSource = accessToken => {
  console.log("retrieving schema source ...")

  const options = {
    hostname: process.env.OPENAPI_HOST,
    port: process.env.OPENAPI_PORT,
    path: "/api-docs-json",
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  }
  const webClient = process.env.OPENAPI_PROTOCOL === "HTTP" ? http : https

  return new Promise((resolve, reject) => {
    const req = webClient.get(options, res => {
      let result = ""
      res.on("data", chunk => {
        result += chunk
      })

      res.on("end", () => {
        const sourceTmpFile = join(
          __dirname,
          "..",
          "..",
          `.${openAPIfilename}.json`
        )
        writeFile(sourceTmpFile, result, err => {
          if (err) {
            reject(err)
            console.log("err", err)
          } else {
            console.log("sourceTmpFile", sourceTmpFile)
            resolve(sourceTmpFile)
          }
        })
      })
    })

    req.on("error", err => {
      reject(err)
    })

    req.end()
  })
}

const generateCode = async source => {
  console.log("generating code...")

  await generate({
    input: source,
    output: join(__dirname, "..", "..", "src", "api"),
    clientName: "ApiClient",
    httpClient: "axios",
    useOptions: true,
    exportServices: true,
  })
}

const cleanup = async source =>
  new Promise((resolve, reject) => {
    rm(source, err => {
      if (err) {
        reject(err)
      } else {
        resolve()
      }
    })
  })

const removeApiFolder = async () => {
  console.log("remove existing folder ...")
  await emptydir(join(__dirname, "..", "..", "..", "src", "api"))
}

const main = async () => {
  // const token = await getAPIAccessToken()

  // remove existing file to replace it
  try {
    await cleanup(openAPIfilename)
  } catch (err) {
    console.log("No openapi definition file to remove")
  }

  const source = await getAPISchemaSource("")

  await removeApiFolder()
  await generateCode(source)
  //  No more cleanup, we need to keep the file to be able to build in gitlab during CD
  //  await cleanup(source)
}

main()
