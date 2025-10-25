import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Star, ArrowRight } from 'lucide-react';
import { api } from '../api';
import { Testimonial } from '../types';

export default function HomePage() {
  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);
  const [currentTestimonial, setCurrentTestimonial] = useState(0);

  useEffect(() => {
    api.getTestimonials(true).then(setTestimonials);
  }, []);

  useEffect(() => {
    if (testimonials.length > 0) {
      const interval = setInterval(() => {
        setCurrentTestimonial((prev) => (prev + 1) % testimonials.length);
      }, 5000);
      return () => clearInterval(interval);
    }
  }, [testimonials.length]);

  return (
    <main className="flex-1">
      <section className="relative h-screen flex items-center justify-center overflow-hidden" aria-label="Hero section">
        <div className="absolute inset-0 bg-gradient-to-br from-pink-100 via-purple-100 to-blue-100" aria-hidden="true"></div>
        <div className="absolute inset-0 opacity-10" style={{ backgroundImage: 'url(https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=1600)', backgroundSize: 'cover', backgroundPosition: 'center' }} aria-hidden="true"></div>
        
        <div className="relative z-10 text-center px-4 max-w-4xl mx-auto">
          <h1 className="text-5xl md:text-7xl font-bold text-gray-800 mb-6 animate-fade-in">
            Sweet Dreams Cake Shop
          </h1>
          <p className="text-xl md:text-2xl text-gray-700 mb-8">
            Handcrafted cakes made with love for your special moments
          </p>
          <Link
            to="/catalog"
            className="inline-flex items-center px-8 py-4 bg-pink-400 text-white rounded-full text-lg font-semibold hover:bg-pink-500 transition-all transform hover:scale-105 shadow-lg"
            aria-label="Browse our cake catalog"
          >
            Browse Cakes
            <ArrowRight className="ml-2 w-5 h-5" aria-hidden="true" />
          </Link>
        </div>
      </section>

      <section className="py-20 px-4 bg-white" aria-labelledby="testimonials-heading">
        <div className="max-w-6xl mx-auto">
          <h2 id="testimonials-heading" className="text-4xl font-bold text-center text-gray-800 mb-12">
            What Our Customers Say
          </h2>
          
          {testimonials.length > 0 && (
            <div className="relative bg-gradient-to-br from-pink-50 to-purple-50 rounded-2xl p-8 md:p-12 shadow-xl">
              <div className="flex flex-col items-center text-center">
                <div className="flex mb-4" aria-label={`Rating: ${testimonials[currentTestimonial].rating} out of 5 stars`}>
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={i}
                      className={`w-6 h-6 ${i < testimonials[currentTestimonial].rating ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300'}`}
                      aria-hidden="true"
                    />
                  ))}
                </div>
                <p className="text-xl text-gray-700 mb-6 italic">
                  "{testimonials[currentTestimonial].comment}"
                </p>
                <p className="text-lg font-semibold text-gray-800">
                  {testimonials[currentTestimonial].user_name}
                </p>
              </div>
              
              <div className="flex justify-center mt-8 space-x-2" role="tablist" aria-label="Testimonial navigation">
                {testimonials.map((_, index) => (
                  <button
                    key={index}
                    onClick={() => setCurrentTestimonial(index)}
                    className={`w-3 h-3 rounded-full transition-all ${index === currentTestimonial ? 'bg-pink-400 w-8' : 'bg-gray-300'}`}
                    aria-label={`View testimonial ${index + 1}`}
                    aria-selected={index === currentTestimonial}
                    role="tab"
                  />
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      <section className="py-20 px-4 bg-gradient-to-br from-pink-50 via-purple-50 to-blue-50" aria-labelledby="features-heading">
        <div className="max-w-6xl mx-auto">
          <h2 id="features-heading" className="text-4xl font-bold text-center text-gray-800 mb-12">
            Why Choose Us
          </h2>
          
          <div className="grid md:grid-cols-3 gap-8">
            <div className="bg-white rounded-xl p-8 shadow-lg hover:shadow-xl transition-shadow">
              <div className="text-4xl mb-4">🎂</div>
              <h3 className="text-2xl font-bold text-gray-800 mb-3">Fresh Ingredients</h3>
              <p className="text-gray-600">
                We use only the finest, freshest ingredients to create our delicious cakes.
              </p>
            </div>
            
            <div className="bg-white rounded-xl p-8 shadow-lg hover:shadow-xl transition-shadow">
              <div className="text-4xl mb-4">🎨</div>
              <h3 className="text-2xl font-bold text-gray-800 mb-3">Custom Designs</h3>
              <p className="text-gray-600">
                Personalize your cake with custom messages and choose from various sizes and frostings.
              </p>
            </div>
            
            <div className="bg-white rounded-xl p-8 shadow-lg hover:shadow-xl transition-shadow">
              <div className="text-4xl mb-4">🚚</div>
              <h3 className="text-2xl font-bold text-gray-800 mb-3">Fast Delivery</h3>
              <p className="text-gray-600">
                Quick and reliable delivery to ensure your cake arrives fresh and on time.
              </p>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
