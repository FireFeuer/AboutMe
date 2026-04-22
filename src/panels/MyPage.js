import PropTypes from 'prop-types';

import React, {useState, useEffect} from 'react';
import bridge from '@vkontakte/vk-bridge';


import { Panel, PanelHeader, Header, Button, Group, Cell, Div, Avatar, Banner, Image, ViewWidth, Tabbar, TabbarItem, List, ModalRoot, ModalCard, SplitLayout, SplitCol, Text, ButtonGroup, Placeholder} from '@vkontakte/vkui';

import { Icon28DonateCircleFillYellow, Icon28UsersOutline, Icon28UserCircleOutline, Icon28Square4Outline, Icon24ChevronCompactLeft  } from '@vkontakte/icons';

export const noop = () => {};


const MyPage = ({ id, go, fetchedUser }) => {

	const params = new URLSearchParams(window.location.search);
	const userId = params.get('vk_user_id');

	const [templates, setTemplates] = useState([]);

	const [text, setText] = useState('one');

	const [idTemplate, setIdTemplate] = useState(0);

	const [idUserTemplate, setIdUserTemplate] = useState(0);

	const [activeModal, setActiveModal] = useState(null);

	const [isVisibleTemplates, setIsVisibleTemplates] = useState(false);
	const toggleModalTemplates = () => setIsVisibleTemplates(!isVisibleTemplates);
	const [isVisibleSwap, setIsVisibleSwap] = useState(true);
	const toggleModalSwap = () => setIsVisibleSwap(!isVisibleSwap);
	const [isVisibleNullTemplates, setIsVisibleNullTemplates] = useState(false);
	const toggleModalNullTemplates = () => setIsVisibleNullTemplates(!isVisibleNullTemplates);


	const modal = (
		<ModalRoot activeModal={activeModal}>
		  <ModalCard 
			id="delete"
			onClose={() => setActiveModal(null)}
			header="Вы точно хотите удалить этот шаблон со своей страницы?"
			actions={
			  <React.Fragment>
				<ButtonGroup mode="horizontal" stretched align="right">
				<Button mode='secondary'  size="l" appearance="accent" stretched
				  onClick={() => {setActiveModal(null)}}>
				  Отмена
				</Button>
				<Button mode='primary' size="l" appearance="accent" stretched
				  onClick={() => {deleteTemplate(userId, idTemplate, idUserTemplate); if(templates.length === 0 ){
					toggleModalNullTemplates();
				}}}>
				  Удалить
				</Button>
				</ButtonGroup>
			  </React.Fragment>
			}
		  />
		</ModalRoot>
	  );

	  function getTemplates() {
		return fetch(`https://aboutmeserver.ru/getUserTemplates/${userId}/`)
		  .then(response => response.json())
		  .then(data => {
			return data;
		  })
		  .catch(error => {
			console.error('Произошла ошибка:', error);
		  });
	  }

	  const reorderList = ({ from, to }, list, updateListFn) => {
		const _list = [...list];
		_list.splice(from, 1);
		_list.splice(to, 0, list[from]);
		updateListFn(_list);
		swapTemplate(userId, from + 1, to + 1);
	  };

	  function swapTemplate(id_user, from, to){
		const url = `https://aboutmeserver.ru/swap/${id_user}/${to}/${from}/`;
		const options = {
			method: 'POST',
			headers: {
				'Content-Type': 'application/json',
				Authorization: `Bearer ${window.location.search}`,
			}
		};
		return fetch(url, options)
		.then(response => response.json())
		.then(data => data);
	  }

	function deleteTemplate(id_user, template_id, id_user_template) {
	const url = `https://aboutmeserver.ru/deleteTemplate/${id_user}/${template_id}/`;
	removeElementById(templates, id_user_template);
	setActiveModal(null);
	const options = {
		method: 'DELETE',
		headers: {
			'Content-Type': 'application/json',
			Authorization: `Bearer ${window.location.search}`,
		}
	};
	return fetch(url, options)
		.then(response => response.json())
		.then(data => data);
	}

	function removeElementFromArray(array, index) {
		array.splice(index, 1);
	  }

	  function removeElementById(array, id) {
		const indexToRemove = array.findIndex(element => element.id === id);
		if (indexToRemove !== -1) {
		  removeElementFromArray(array, indexToRemove);
		}
	  }

	  function showAd() {
		bridge.send('VKWebAppShowNativeAds', { ad_format: 'interstitial' })
			.then((data) => {
				window.lastAdShown = new Date().getTime();
			})
			.catch((error) => { console.log(error); });
	  } 
	
	  function canShowAd() {
		if (!window.lastAdShown || (new Date().getTime() - window.lastAdShown > 30 * 1000)) {
			return true;
		} else {
			return false;
		}
	  }

	  useEffect(() => {
		if(window.firstAdds == false){
			if (canShowAd()) {
				showAd();
			  }
		}
		if(window.firstAdds == null){
			window.firstAdds = false;
		}
		history.pushState({}, '', window.location.pathname + window.location.search);
		getTemplates().then(setTemplates);
	
		// Создаем переменную для хранения функции отписки
		let bannerAdUnsubscribe;
	
		// Функция для показа баннерной рекламы
		const showBannerAd = () => {
		  bridge.send('VKWebAppShowBannerAd', {
			banner_location: 'bottom'
		  })
		  .then((data) => {
			if (data.result) {
			  // Если баннер успешно показан, сохраняем функцию отписки
			  bannerAdUnsubscribe = data.unsubscribe;
			}
		  })
		  .catch((error) => {
		  });
		};
	
		// Вызываем функцию показа баннерной рекламы
		showBannerAd();
	
		// Чистая функция для отписки от баннерной рекламы
		return () => {
		  if (bannerAdUnsubscribe) {
			bannerAdUnsubscribe();
		  }
		};
	  }, []);

	  useEffect(() => {
		if(templates.length === 0 ){
			toggleModalNullTemplates();
		}
	  }, [templates]); 

	return (
	<Panel id={id}>
	<Tabbar >
      <TabbarItem selected={text === 'one'} onClick={() => setText('one')} text="Моя страница">
        <Icon28UserCircleOutline />
      </TabbarItem>
      <TabbarItem selected={text === 'two'} onClick={go} data-to="allcategories"  text="Все шаблоны">
        <Icon28Square4Outline /> 
      </TabbarItem>
      <TabbarItem selected={text === 'three'} onClick={go} data-to="friendspage"  text="Друзья">
        <Icon28UsersOutline />
      </TabbarItem>
	  {/* <TabbarItem selected={text === 'four'} onClick={go} data-to="premiumpage" text="Premium">
        <Icon28DonateCircleFillYellow />
      </TabbarItem> */}
    </Tabbar>
	{fetchedUser &&
    <Panel hidden={isVisibleTemplates}>

	
		<Group>
		  <Cell
			before={fetchedUser.photo_200 ? <Avatar src={fetchedUser.photo_200}/> : null}
			subtitle={fetchedUser.city && fetchedUser.city.title ? fetchedUser.city.title : ''}
		  >
			{`${fetchedUser.first_name} ${fetchedUser.last_name}`}
		  </Cell>
		</Group>

		<Panel hidden={isVisibleNullTemplates}>
			<Placeholder header={`Похоже, что у вас ещё нет ни одного шаблона. Добавьте новый шаблон во вкладке "Все шаблоны"`}></Placeholder>
		</Panel>
	

			<SplitLayout modal={modal}>
		<SplitCol >
	  < List style={{ marginBottom: '60px'}}>
		{templates.map(template => (

			<Banner
				before={
					<Image
					size={98}
					src={`https://aboutmeserver.ru/static/images/${template.template.image}`}
					/>
				}
				key={template.id}
				size={98}
				header={`${fetchedUser.first_name} - ${template.template.text}`} 
				asideMode="dismiss"
				onDismiss={() => {setIdTemplate(template.template.id); setActiveModal('delete'); setIdUserTemplate(template.id); }}
				onClick={() => {} }
				actions={   
				  <Button onClick={() => {
					bridge.send('VKWebAppCheckNativeAds', { ad_format: 'interstitial'}); // проверка на наличие рекламы

					if (canShowAd()) {
						showAd();
					  }
					toggleModalTemplates();
					toggleModalSwap();
				  }}>Переместить</Button>
				}
			/>
	
		))}
		</List>
			</SplitCol>
				</SplitLayout>
	</Panel>  }
	 

		 {/* <Banner 
		  mode="image"
		  before={
			<Image
			  size={98}
			  src={'http://127.0.0.1:8000/static/images/steak.png'}
			/>
		  }
		  background={
            <div
              style={{
				border: '2px solid #E32635',
                borderRadius: '9px',

              }}
            />
          }
		  actions={
            <Button appearance="overlay" size="s">
              Редактировать
            </Button>
          } 
		  asideMode="dismiss"
		  text="Как и мой"
		  header="Aidar - ценитель автомобилей Chevrolet"
		/> */}
	{fetchedUser &&
		<Panel hidden={isVisibleSwap}>
			 <Tabbar mode="horizontal" style={{ position: 'sticky', top: 0, zIndex: 100, width: "100%" }}>
			<Cell mode="horizontal" style={{ zIndex: 100, width: "100%" }}  before={<Icon24ChevronCompactLeft/>} onClick={() => {
				toggleModalSwap();
				toggleModalTemplates();
				
			}}><div><Text weight="1" height='30'>Назад</Text></div></Cell></Tabbar>
	
			<List style={{ marginBottom: '60px'}}>
		
		{templates.map(template => (
			
				<Cell key={template.id} style={{margin: '9px'}}
				before={<Image size={62}
					src={`https://aboutmeserver.ru/static/images/${template.template.image}`}/>} 
					draggable  onDragFinish={({ from, to }) =>
						reorderList({ from, to }, templates, setTemplates)
					  }>
						
                	{`${fetchedUser.first_name} - ${template.template.text}`} 
              	</Cell>
		))}
			</List>
		</Panel>}

	</Panel>
	); };

	MyPage.propTypes = {
	id: PropTypes.string.isRequired,
	go: PropTypes.func.isRequired,
	fetchedUser: PropTypes.shape({
		photo_200: PropTypes.string,
		first_name: PropTypes.string,
		last_name: PropTypes.string,
		city: PropTypes.shape({
			title: PropTypes.string,
		}),
	}),
};

export default MyPage;