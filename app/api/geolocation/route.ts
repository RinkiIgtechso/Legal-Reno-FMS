import { NextRequest, NextResponse } from "next/server"

// Configuración de mapas por país
const countryMapConfig: Record<string, {
  name: string
  bbox: string
  marker: string
  zoom: number
}> = {
  MX: {
    name: "México",
    bbox: "-117.1275,14.5388,-86.7105,32.7186",
    marker: "23.6345,-102.5528",
    zoom: 5
  },
  US: {
    name: "Estados Unidos",
    bbox: "-125.0,24.0,-66.0,49.0",
    marker: "37.0902,-95.7129",
    zoom: 4
  },
  CA: {
    name: "Canadá",
    bbox: "-141.0,41.0,-52.0,83.0",
    marker: "56.1304,-106.3468",
    zoom: 3
  },
  ES: {
    name: "España",
    bbox: "-9.5,35.9,4.3,43.8",
    marker: "40.4637,-3.7492",
    zoom: 6
  },
  AR: {
    name: "Argentina",
    bbox: "-73.5,-55.0,-53.6,-21.8",
    marker: "-38.4161,-63.6167",
    zoom: 4
  },
  BR: {
    name: "Brasil",
    bbox: "-73.9,-33.7,-34.8,5.3",
    marker: "-14.2350,-51.9253",
    zoom: 4
  },
  CL: {
    name: "Chile",
    bbox: "-75.6,-55.9,-66.4,-17.5",
    marker: "-35.6751,-71.5430",
    zoom: 4
  },
  CO: {
    name: "Colombia",
    bbox: "-79.0,-4.2,-66.8,12.5",
    marker: "4.5709,-74.2973",
    zoom: 5
  },
  PE: {
    name: "Perú",
    bbox: "-81.3,-18.3,-68.6,-0.0",
    marker: "-9.1900,-75.0152",
    zoom: 5
  },
  FR: {
    name: "Francia",
    bbox: "-5.1,41.3,9.6,51.1",
    marker: "46.2276,2.2137",
    zoom: 6
  },
  DE: {
    name: "Alemania",
    bbox: "5.9,47.3,15.0,55.0",
    marker: "51.1657,10.4515",
    zoom: 6
  },
  IT: {
    name: "Italia",
    bbox: "6.6,36.6,18.5,47.1",
    marker: "41.8719,12.5674",
    zoom: 6
  },
  GB: {
    name: "Reino Unido",
    bbox: "-8.6,49.9,1.8,60.8",
    marker: "55.3781,-3.4360",
    zoom: 6
  },
  PT: {
    name: "Portugal",
    bbox: "-9.5,36.9,-6.2,42.1",
    marker: "39.3999,-8.2245",
    zoom: 7
  }
}

export async function GET(request: NextRequest) {
  try {
    // Intentar obtener el país desde los headers de Vercel/Cloudflare
    const country = request.headers.get("x-vercel-ip-country") || 
                   request.headers.get("cf-ipcountry") ||
                   "MX" // Default a México

    // Obtener configuración del país
    const config = countryMapConfig[country] || countryMapConfig.MX

    return NextResponse.json({
      country,
      countryName: config.name,
      mapConfig: {
        bbox: config.bbox,
        marker: config.marker,
        zoom: config.zoom
      }
    })
  } catch (error) {
    console.error("Error detecting geolocation:", error)
    
    // Retornar configuración por defecto (México)
    return NextResponse.json({
      country: "MX",
      countryName: "México",
      mapConfig: countryMapConfig.MX
    })
  }
}
