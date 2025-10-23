import { Image } from 'lucide-react'
import { Picture } from '@/components/ui/Picture'
import beachSunset from '/src/assets/images/gallery/beach-sunset.jpeg?&w=320;640;768;1024;1280&format=avif;webp;original&responsive'
import infinityPoolSunset from '/src/assets/images/gallery/infinity-pool-sunset.jpeg?&w=320;640;768;1024;1280&format=avif;webp;original&responsive'
import poolOceanBoat from '/src/assets/images/gallery/pool-ocean-boat.jpeg?&w=320;640;768;1024;1280&format=avif;webp;original&responsive'
// Import gallery images with responsive processing
import poolSalaOcean from '/src/assets/images/gallery/pool-sala-ocean.jpeg?&w=320;640;768;1024;1280&format=avif;webp;original&responsive'
import sunsetFishing from '/src/assets/images/gallery/sunset-fishing.jpeg?&w=320;640;768;1024;1280&format=avif;webp;original&responsive'
import villaA4View from '/src/assets/images/gallery/villa-a4-view.jpeg?&w=320;640;768;1024;1280&format=avif;webp;original&responsive'
import villaC11Pool from '/src/assets/images/gallery/villa-c11-pool.jpeg?&w=320;640;768;1024;1280&format=avif;webp;original&responsive'

// Gallery images for testing
const galleryImages = [
	{ src: poolSalaOcean, alt: 'Pool sala with ocean view' },
	{ src: villaC11Pool, alt: 'Villa C11 pool area' },
	{ src: beachSunset, alt: 'Beautiful beach sunset' },
	{ src: infinityPoolSunset, alt: 'Infinity pool at sunset' },
	{ src: poolOceanBoat, alt: 'Pool with ocean and boat view' },
	{ src: sunsetFishing, alt: 'Fishing boat at sunset' },
	{ src: villaA4View, alt: 'Villa A4 ocean view' },
]

export const displayName = 'Debug Picture Page'
export const description =
	'Testing the Picture component powered by @responsive-image/react with gallery images from Ko Lanta villas.'
export const icon = Image

export default function DebugPicturePage() {
	return (
		<div className="container mx-auto py-8 space-y-12">
			<div className="space-y-4">
				<h1 className="text-3xl font-bold">ResponsiveImage Picture Component Demo</h1>
				<p className="text-muted-foreground">
					Testing the Picture component powered by @responsive-image/react with gallery images from Ko Lanta villas.
				</p>
			</div>

			<div className="grid gap-8">
				{/* Basic ResponsiveImage */}
				<section className="space-y-4">
					<h2 className="text-2xl font-semibold">Basic Responsive Picture</h2>
					<p className="text-sm text-muted-foreground">
						Automatic format optimization (AVIF, WebP, JPEG) and responsive sizing
					</p>
					<div className="border rounded-lg p-4 bg-muted/10">
						<Picture src={poolSalaOcean} alt="Pool sala with ocean view" className="w-full max-w-md rounded-lg" />
					</div>
					<pre className="bg-muted p-3 rounded text-sm overflow-x-auto">
						{`// Import with responsive processing
import poolSalaOcean from '/src/assets/images/gallery/pool-sala-ocean.jpeg?&w=320;640;768;1024;1280&format=avif;webp;original&responsive'

<Picture
	src={poolSalaOcean}
	alt="Pool sala with ocean view"
	className="w-full max-w-md rounded-lg"
/>`}
					</pre>
				</section>

				{/* With Sizes Attribute */}
				<section className="space-y-4">
					<h2 className="text-2xl font-semibold">Responsive with Sizes</h2>
					<p className="text-sm text-muted-foreground">Using sizes attribute for optimal responsive behavior</p>
					<div className="border rounded-lg p-4 bg-muted/10">
						<Picture
							src={beachSunset}
							alt="Beautiful beach sunset"
							sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
							className="w-full rounded-lg"
						/>
					</div>
					<pre className="bg-muted p-3 rounded text-sm overflow-x-auto">
						{`<Picture
	src="/src/assets/images/gallery/beach-sunset.jpeg"
	alt="Beautiful beach sunset"
	sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
	className="w-full rounded-lg"
/>`}
					</pre>
				</section>

				{/* Eager Loading */}
				<section className="space-y-4">
					<h2 className="text-2xl font-semibold">Eager Loading</h2>
					<p className="text-sm text-muted-foreground">Above-the-fold images with eager loading</p>
					<div className="border rounded-lg p-4 bg-muted/10">
						<Picture
							src={infinityPoolSunset}
							alt="Infinity pool at sunset"
							loading="eager"
							decoding="sync"
							className="w-full max-w-lg rounded-lg"
						/>
					</div>
					<pre className="bg-muted p-3 rounded text-sm overflow-x-auto">
						{`<Picture
	src="/src/assets/images/gallery/infinity-pool-sunset.jpeg"
	alt="Infinity pool at sunset"
	loading="eager"
	decoding="sync"
	className="w-full max-w-lg rounded-lg"
/>`}
					</pre>
				</section>

				{/* Gallery Grid */}
				<section className="space-y-4">
					<h2 className="text-2xl font-semibold">Gallery Grid</h2>
					<p className="text-sm text-muted-foreground">Multiple responsive images in a grid layout</p>
					<div className="border rounded-lg p-4 bg-muted/10">
						<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
							{/* biome-ignore lint/suspicious/noArrayIndexKey: Debug page - static gallery images for demonstration */}
							{galleryImages.map((image, i) => (
								<Picture
									key={i}
									src={image.src}
									alt={image.alt}
									sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
									className="w-full aspect-[4/3] object-cover rounded-lg"
								/>
							))}
						</div>
					</div>
					<pre className="bg-muted p-3 rounded text-sm overflow-x-auto">
						{`<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
	{galleryImages.map((image, i) => (
		<Picture
			key={i}
			src={image.src}
			alt={image.alt}
			sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
			className="w-full aspect-[4/3] object-cover rounded-lg"
		/>
	))}
</div>`}
					</pre>
				</section>

				{/* Large Hero Image */}
				<section className="space-y-4">
					<h2 className="text-2xl font-semibold">Hero Image</h2>
					<p className="text-sm text-muted-foreground">Full-width hero image with optimal loading</p>
					<div className="border rounded-lg p-4 bg-muted/10">
						<Picture
							src={villaC11Pool}
							alt="Villa C11 pool area hero shot"
							sizes="100vw"
							loading="eager"
							className="w-full h-96 object-cover rounded-lg"
						/>
					</div>
					<pre className="bg-muted p-3 rounded text-sm overflow-x-auto">
						{`<Picture
	src="/src/assets/images/gallery/villa-c11-pool.jpeg"
	alt="Villa C11 pool area hero shot"
	sizes="100vw"
	loading="eager"
	className="w-full h-96 object-cover rounded-lg"
/>`}
					</pre>
				</section>

				{/* Technical Details */}
				<section className="space-y-4">
					<h2 className="text-2xl font-semibold">Technical Implementation</h2>
					<p className="text-sm text-muted-foreground">How ResponsiveImage works with Vite</p>
					<div className="border rounded-lg p-4 bg-muted/10 space-y-4">
						<div>
							<h4 className="font-semibold mb-2">Vite Plugin Configuration</h4>
							<pre className="text-sm bg-muted/50 p-2 rounded">
								{`responsiveImage({
	formats: ['avif', 'webp', 'jpeg'],
	widths: [320, 640, 768, 1024, 1280, 1920],
})`}
							</pre>
						</div>

						<div>
							<h4 className="font-semibold mb-2">Automatic Features</h4>
							<ul className="text-sm space-y-1 list-disc list-inside">
								<li>✅ Automatic format optimization (AVIF → WebP → JPEG fallback)</li>
								<li>✅ Responsive srcset generation at build time</li>
								<li>✅ Lazy loading by default</li>
								<li>✅ Optimized for Core Web Vitals (CLS prevention)</li>
								<li>✅ TypeScript support</li>
								<li>✅ Works with local images in /src/assets/</li>
							</ul>
						</div>

						<div>
							<h4 className="font-semibold mb-2">Generated HTML Structure</h4>
							<p className="text-xs text-muted-foreground">
								ResponsiveImage generates optimized {'<picture>'} elements with multiple {'<source>'} tags for different
								formats and a fallback {'<img>'} element, all with proper srcset attributes.
							</p>
						</div>
					</div>
				</section>

				{/* Performance Comparison */}
				<section className="space-y-4">
					<h2 className="text-2xl font-semibold">Performance Benefits</h2>
					<p className="text-sm text-muted-foreground">ResponsiveImage vs standard img elements</p>
					<div className="border rounded-lg p-4 bg-muted/10">
						<div className="grid md:grid-cols-2 gap-6">
							<div>
								<h4 className="font-semibold mb-2 text-red-600">❌ Standard IMG</h4>
								<ul className="text-sm space-y-1">
									<li>• Single format (usually JPEG)</li>
									<li>• Fixed resolution</li>
									<li>• Large file sizes</li>
									<li>• No lazy loading</li>
									<li>• No format optimization</li>
								</ul>
								<pre className="text-xs bg-red-50 dark:bg-red-950 p-2 rounded mt-2">
									{`<img src="image.jpg" alt="..." />`}
								</pre>
							</div>
							<div>
								<h4 className="font-semibold mb-2 text-green-600">✅ ResponsiveImage</h4>
								<ul className="text-sm space-y-1">
									<li>• Multiple formats (AVIF, WebP, JPEG)</li>
									<li>• Multiple resolutions (6 sizes)</li>
									<li>• 40-80% smaller file sizes</li>
									<li>• Lazy loading by default</li>
									<li>• Optimal format selection</li>
								</ul>
								<pre className="text-xs bg-green-50 dark:bg-green-950 p-2 rounded mt-2">
									{`<Picture src="image.jpg" alt="..." />`}
								</pre>
							</div>
						</div>
					</div>
				</section>

				{/* Usage Examples */}
				<section className="space-y-4">
					<h2 className="text-2xl font-semibold">Usage Examples</h2>
					<div className="grid md:grid-cols-2 gap-4">
						<div className="border rounded-lg p-4">
							<h4 className="font-semibold mb-2">Card Images</h4>
							<Picture
								src={sunsetFishing}
								alt="Card example"
								sizes="(max-width: 768px) 100vw, 50vw"
								className="w-full h-32 object-cover rounded mb-2"
							/>
							<pre className="text-xs bg-muted/50 p-2 rounded">
								{`<Picture
	src="..."
	sizes="(max-width: 768px) 100vw, 50vw"
	className="w-full h-32 object-cover"
/>`}
							</pre>
						</div>
						<div className="border rounded-lg p-4">
							<h4 className="font-semibold mb-2">Thumbnail</h4>
							<Picture
								src={villaA4View}
								alt="Thumbnail example"
								sizes="150px"
								className="w-24 h-24 object-cover rounded-full mb-2"
							/>
							<pre className="text-xs bg-muted/50 p-2 rounded">
								{`<Picture
	src="..."
	sizes="150px"
	className="w-24 h-24 object-cover rounded-full"
/>`}
							</pre>
						</div>
					</div>
				</section>
			</div>
		</div>
	)
}
