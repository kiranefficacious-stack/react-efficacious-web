import { motion } from 'framer-motion';
import { Star, Quote, Sparkles } from 'lucide-react';
import { useProductTestimonials } from '../../../../hooks/useProductTestimonials';

const initialTestimonials = [
  {
    id: 1,
    quote: "Implementing e-Smart Queue completely transformed our branch. Lobby congestion is down by 80%, and our tellers can prepare for consultations before clients even walk in.",
    author: "Sarah Jenkins",
    name: "Sarah Jenkins",
    role: "Branch Manager",
    organization: "Metro Financial",
    avatar: "https://i.pravatar.cc/150?u=sarah",
    stars: 5
  },
  {
    id: 2,
    quote: "Managing dock doors used to mean idle trucks and delays. Now, carriers book slots in real-time, scan their QR code at the gate, and keep our supply chain moving smoothly.",
    author: "Marcus Chen",
    name: "Marcus Chen",
    role: "Hub Coordinator",
    organization: "Apex Logistics",
    avatar: "https://i.pravatar.cc/150?u=marcus",
    stars: 5
  },
  {
    id: 3,
    quote: "I used to take half a day off work just to visit a clinic or renew documents. With this app, I book my slot, scan my QR pass, and walk straight in.",
    author: "Elena Rodriguez",
    name: "Elena Rodriguez",
    role: "Everyday User",
    organization: "Citizen Portal",
    avatar: "https://i.pravatar.cc/150?u=elena",
    stars: 5
  }
];

export function Testimonials() {
  const testimonials = useProductTestimonials('eSmart Queue', initialTestimonials);

  return (
    <section id="testimonials" className="py-24 bg-white dark:bg-[#0B1120] border-b border-slate-200 dark:border-slate-800 scroll-mt-20 transition-colors duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <span className="inline-flex items-center gap-1.5 text-xs uppercase font-extrabold tracking-widest text-[#E48100] bg-amber-50 dark:bg-amber-950/50 px-3.5 py-1.5 rounded-full border border-amber-200/70 dark:border-amber-800/70 mb-4">
            <Sparkles size={12} />
            Customer Stories
          </span>
          <h2 className="text-3xl md:text-4xl lg:text-5xl font-black text-slate-900 dark:text-white tracking-tight">
            Trusted by Businesses &amp; Everyday Users
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {testimonials.map((testimonial, index) => {
            const authorName = testimonial.author || testimonial.name || 'Anonymous';
            const starsCount = typeof testimonial.stars === 'number' ? testimonial.stars : 5;

            return (
              <motion.div
                key={testimonial.id || testimonial.author || index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                className="bg-slate-50 dark:bg-slate-900 p-7 rounded-3xl border border-slate-200/80 dark:border-slate-800 flex flex-col relative justify-between hover:border-primary-400/50 hover:shadow-lg transition-all"
              >
                <div>
                  <Quote className="absolute top-6 right-6 text-slate-200 dark:text-slate-800 w-10 h-10" />

                  <div className="flex gap-1 mb-5 relative z-10">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star
                        key={i}
                        className={`w-4 h-4 ${i < starsCount ? 'fill-amber-400 text-amber-400' : 'text-slate-300 dark:text-slate-700'}`}
                      />
                    ))}
                  </div>

                  <p className="text-slate-700 dark:text-slate-300 text-sm leading-relaxed mb-7 relative z-10">
                    "{testimonial.quote}"
                  </p>
                </div>

                <div className="flex items-center gap-3.5 relative z-10 pt-4 border-t border-slate-200/70 dark:border-slate-800">
                  {testimonial.avatar ? (
                    <img
                      src={testimonial.avatar}
                      alt={authorName}
                      className="w-10 h-10 rounded-full bg-slate-200 dark:bg-slate-800 object-cover border border-slate-200 dark:border-slate-700"
                    />
                  ) : (
                    <div className="w-10 h-10 rounded-full bg-primary-100 dark:bg-primary-950 text-primary-700 dark:text-primary-300 text-xs font-bold flex items-center justify-center">
                      {authorName.substring(0, 2).toUpperCase()}
                    </div>
                  )}
                  <div>
                    <h4 className="font-bold text-sm text-slate-900 dark:text-white">{authorName}</h4>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {testimonial.role}
                      {testimonial.organization ? ` • ${testimonial.organization}` : ''}
                    </p>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
