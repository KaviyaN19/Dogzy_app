import SwiftUI

struct MainTabView: View {
    enum Tab { case home, detect, records, tips, profile }
    @State private var selectedTab: Tab = .home
    @EnvironmentObject var userSession: UserSession

    var body: some View {
        TabView(selection: $selectedTab) {

            // Home
            NavigationStack {
                HomeDashboardView()
            }
            .tabItem {
                Image(systemName: "house.fill")
                Text("Home")
            }
            .tag(Tab.home)

            // Scan (AI Disease)
            NavigationStack {
                AIDiseaseDetectionView()
            }
            .tabItem {
                Image(systemName: "viewfinder")
                Text("Scan")
            }
            .tag(Tab.detect)

            // Records (HealthRecords)
            NavigationStack {
                HealthRecordsView()
            }
            .tabItem {
                Image(systemName: "folder.fill")
                Text("Records")
            }
            .tag(Tab.records)

            // Care (Grooming & Tips)
            NavigationStack {
                GroomingTipsListView()
            }
            .tabItem {
                Image(systemName: "sparkles")
                Text("Care")
            }
            .tag(Tab.tips)

            // Profile
            NavigationStack {
                ProfileView()
            }
            .tabItem {
                Image(systemName: "person.crop.circle.fill")
                Text("Profile")
            }
            .tag(Tab.profile)
        }
        .tint(LiquidTheme.accentPurple)
        .preferredColorScheme(.light)
    }
}

#Preview {
    MainTabView()
        .environmentObject(UserSession())
}
