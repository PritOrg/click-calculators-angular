import { Component } from '@angular/core';

@Component({
  selector: 'app-footer',
  standalone: false,
  templateUrl: './footer.component.html',
  styleUrl: './footer.component.css',
})
export class FooterComponent {
  currentYear = new Date().getFullYear();

  readonly developerName = 'PRIT VASANI & Team';
  readonly companyName = "Developer's Paradise";
  readonly githubUrl = 'https://github.com/PritOrg';
  readonly repoUrl = 'https://github.com/PritOrg/click-calculators-angular';
  readonly expertise =
    "Masters in Flutter App & Web Development, ASP.NET Technology, MEAN & MERN Stack Development. Your one-stop solution for all development needs.";
}
