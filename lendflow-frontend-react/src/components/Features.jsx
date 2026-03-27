import { useNavigate } from 'react-router-dom';

export default function Features() {
  const navigate = useNavigate();

  const handleFeatureClick = (title) => {
    // Example action on card click
    alert(`Feature clicked: ${title}`);
    console.log('Feature clicked:', title);
    if (title === 'Instant Feedback') {
      // navigate to app form for simulation
      navigate('/application');
    }
  };

  const features = [
    {
      icon: 'biotech',
      title: 'Precision Scoring',
      description: 'Utilize deep learning models that identify non-linear correlations standard credit scoring misses.',
      bgColor: 'bg-primary-container',
      textColor: 'text-primary',
      image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDyDAREhIZ3WlvNy4Jzlj5uSmOvTh9KlzpOYppRbI8tEEQRSQO8q6A6c1A3bX5P0EyFzXVHw-iqoD9QKUzQ1QnydkEG6BmQjB7zTO_CEPvYP_d6_9E2kpEKTf68t8_5K3tq-2dcPVi1SCXrAPyoEE01kWIRjpm2P6oCorlL5yFfo4Ze_-iYIgERGuFQrO1hZyV7_EkaSr697Zu5AUwxLWICdKHENZhsycU7TuKl0mGLCTHNYIMT4n1zDqttKVhjPaC6G2KB-g1rTf76',
    },
    {
      icon: 'visibility',
      title: 'Unmatched Transparency',
      description: 'Every decision comes with a detailed reasoning report, ensuring full regulatory compliance and audit trails.',
      bgColor: 'bg-surface-container',
      textColor: 'text-secondary',
      listItems: ['Regulatory Compliant', 'Explainable Model Output'],
    },
    {
      icon: 'bolt',
      title: 'Instant Feedback',
      description: 'Accelerate your workflow with real-time pre-qualification results that reduce application drop-off rates.',
      bgColor: 'bg-tertiary-fixed',
      textColor: 'text-on-tertiary-fixed',
      specialContent: '< 2.4s Response',
    },
  ];

  return (
    <section className="bg-surface-container-low px-12 py-24">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-20">
          <h2 className="headline-font text-3xl font-extrabold mb-4">The Future of Underwriting</h2>
          <p className="text-secondary max-w-2xl mx-auto">Our multi-layered AI engine processes thousands of variables to deliver a definitive risk profile in seconds.</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {features.map((feature, index) => (
            <div
              key={index}
              className="bg-white p-8 rounded-2xl shadow-sm hover:shadow-xl transition-shadow group cursor-pointer"
              onClick={() => handleFeatureClick(feature.title)}
            >
              <div className={`w-14 h-14 rounded-2xl ${feature.bgColor} ${feature.textColor} flex items-center justify-center mb-6 group-hover:scale-110 transition-transform`}>
                <span className="material-symbols-outlined text-3xl">{feature.icon}</span>
              </div>
              <h3 className="headline-font text-xl font-bold mb-3">{feature.title}</h3>
              <p className="text-secondary text-sm leading-relaxed mb-6">{feature.description}</p>
              {feature.image && (
                <div className="p-4 bg-surface-container-low rounded-xl">
                  <img alt="Data Visualization Chart" className="rounded-lg shadow-sm" src={feature.image} />
                </div>
              )}
              {feature.listItems && (
                <div className="space-y-3">
                  {feature.listItems.map((item, i) => (
                    <div key={i} className="flex items-center gap-3 p-3 bg-surface-container-lowest rounded-xl border border-outline-variant/10">
                      <span className="material-symbols-outlined text-primary text-sm" style={{fontVariationSettings: "'FILL' 1"}}>check_circle</span>
                      <span className="text-xs font-semibold">{item}</span>
                    </div>
                  ))}
                </div>
              )}
              {feature.specialContent && (
                <div className="relative h-24 bg-gradient-to-r from-primary-container to-primary rounded-xl flex items-center justify-center overflow-hidden">
                  <div className="absolute -right-4 -bottom-4 opacity-20">
                    <span className="material-symbols-outlined text-8xl">history_edu</span>
                  </div>
                  <span className="text-white font-bold text-2xl tracking-tighter">{feature.specialContent}</span>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}