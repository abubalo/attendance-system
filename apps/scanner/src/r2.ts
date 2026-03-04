import { S3Client, PutObjectCommand, GetObjectCommand, DeleteObjectCommand } from "@aws-sdk/client-s3"
import { env } from "./env"

// R2 client — used by apps/scanner when SCANNER_ADAPTER=real.
// The mock adapter does not use this — r2Keys are simulated.
// Cloudflare R2 is S3-compatible, so we use the AWS SDK pointed at the R2 endpoint.

let client: S3Client | null = null

function getR2Client(): S3Client {
  if (!client) {
    client = new S3Client({
      region: "auto",
      endpoint: `https://${env.CLOUDFLARE_ACCOUNT_ID}.r2.cloudflarestorage.com`,
      credentials: {
        accessKeyId: env.R2_ACCESS_KEY_ID,
        secretAccessKey: env.R2_SECRET_ACCESS_KEY,
      },
    })
  }
  return client
}

export async function uploadTemplate(r2Key: string, data: Buffer): Promise<void> {
  const r2 = getR2Client()
  await r2.send(
    new PutObjectCommand({
      Bucket: env.R2_BUCKET_NAME,
      Key: r2Key,
      Body: data,
      ContentType: "application/octet-stream",
    })
  )
}

export async function downloadTemplate(r2Key: string): Promise<Buffer> {
  const r2 = getR2Client()
  const response = await r2.send(
    new GetObjectCommand({
      Bucket: env.R2_BUCKET_NAME,
      Key: r2Key,
    })
  )

  if (!response.Body) {
    throw new Error(`Template not found in R2: ${r2Key}`)
  }

  // Convert the readable stream to a Buffer
  const chunks: Uint8Array[] = []
  for await (const chunk of response.Body as AsyncIterable<Uint8Array>) {
    chunks.push(chunk)
  }
  return Buffer.concat(chunks)
}

export async function deleteTemplate(r2Key: string): Promise<void> {
  const r2 = getR2Client()
  await r2.send(
    new DeleteObjectCommand({
      Bucket: env.R2_BUCKET_NAME,
      Key: r2Key,
    })
  )
}