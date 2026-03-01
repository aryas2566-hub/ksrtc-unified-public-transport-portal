import { Component } from '@angular/core';

@Component({
  selector: 'app-about',
  template: `
    <div class="about-page">
      <div class="container">
        <h1>About KSRTC Portal</h1>
        <p>The Kerala State Road Transport Corporation (KSRTC) is the state-run bus company in Kerala, India. It is one of the oldest state-run public bus transport services in India.</p>
        
        <h2>Our Mission</h2>
        <p>To provide safe, reliable, and comfortable travel experiences to the citizens and visitors of Kerala through innovation and efficient service delivery.</p>
        
        <h2>Why Choose Us?</h2>
        <ul>
          <li>Wide network covering every corner of Kerala</li>
          <li>Affordable pricing for all sections of society</li>
          <li>Easy online booking and concession management</li>
          <li>Well-maintained fleet of various bus types</li>
        </ul>
      </div>
    </div>
  `,
  styles: [`
    .about-page { padding-top: 100px; padding-bottom: 50px; background: white; min-height: 80vh; }
    .container { max-width: 800px; margin: 0 auto; line-height: 1.6; color: #444; }
    h1 { color: #c62828; font-size: 2.5rem; margin-bottom: 30px; }
    h2 { color: #333; margin-top: 30px; }
    ul { padding-left: 20px; }
    li { margin-bottom: 10px; }
  `]
})
export class AboutComponent { }
