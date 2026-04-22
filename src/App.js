import React, { useState, useEffect } from 'react';
import bridge from '@vkontakte/vk-bridge';
import { View, ScreenSpinner, AdaptivityProvider, AppRoot, ConfigProvider, SplitLayout, SplitCol } from '@vkontakte/vkui';
import '@vkontakte/vkui/dist/vkui.css';

import MyPage from './panels/MyPage';
import AllCategories from './panels/AllCategories';
import FriendsPage from './panels/FriendsPage';
import PremiumPage from './panels/PremiumPage';
import TemplatesPage from './panels/TemplatesPage';
import SwapPage from './panels/SwapPage';
export let lastAdShown = null;
export let firstAdds = null;

const App = () => {
	const [activePanel, setActivePanel] = useState('mypage');
	const [fetchedUser, setUser] = useState(null);
	const [popout, setPopout] = useState(null);
	
	useEffect(() => {
		async function fetchData() {
			const user = await bridge.send('VKWebAppGetUserInfo');
			setUser(user);
			setPopout(null);
		}
		fetchData();
	}, []);

	const go = e => {
		setActivePanel(e.currentTarget.dataset.to);
	};

	return (
		<ConfigProvider>
			<AdaptivityProvider>
				<AppRoot>
					<SplitLayout popout={popout}>
						<SplitCol>
							<View activePanel={activePanel}>
								<MyPage id='mypage' fetchedUser={fetchedUser} go={go} />
								<AllCategories id='allcategories' fetchedUser={fetchedUser} go={go} />
								<TemplatesPage id='templatespage' go={go} />
								<FriendsPage id='friendspage' go={go} />
								<SwapPage id='swappage' go={go} />
								<PremiumPage id='premiumpage' go={go} />
							</View>
						</SplitCol>
					</SplitLayout>
				</AppRoot>
			</AdaptivityProvider>
		</ConfigProvider>
	);
}

export default App;
