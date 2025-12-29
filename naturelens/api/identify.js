export default async function handler(req, res) {
  try {
    const base64Image = req.body.image.split(",")[1];

    const response = await fetch(
      "https://api.inaturalist.org/v1/computervision/score_image",
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ image: base64Image })
      }
    );

    const data = await response.json();

    if (!data.results || data.results.length === 0) {
      throw new Error("No identification");
    }

    const top = data.results[0];
    const taxon = top.taxon;

    const commonName =
      taxon.preferred_common_name || "Unknown species";

    const scientificName = taxon.name || "Unknown scientific name";

    const confidence = (top.score * 100).toFixed(2);

    res.status(200).json({
      easy: `This is likely a ${commonName}. You can commonly find it around people or in nature.`,
      advanced: `
Common Name: ${commonName}
Scientific Name: ${scientificName}
Rank: ${taxon.rank}
Confidence: ${confidence}%

Fun Fact:
Every species has a scientific name used worldwide by scientists.
      `
    });

  } catch (err) {
    res.status(200).json({
      easy: "Sorry, I couldn't clearly identify this species.",
      advanced: "The image was unclear or the service is unavailable."
    });
  }
}
